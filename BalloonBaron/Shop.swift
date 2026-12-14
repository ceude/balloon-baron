import StoreKit
import BalloonBaronCore

/// The App Store side of the bazaar (StoreKit 2): every item but the free lanterns is a non-consumable product
/// `balloonbaron.<item>`. A purchase belongs to the Apple ID, so a new game or a new phone gets it back: at launch,
/// at a new game and on Restore the current entitlements are granted again. `grant` puts an item into the game.
@MainActor @Observable
final class Shop {
    static let shared = Shop()
    private(set) var products: [StoreItem: Product] = [:]
    /// The item being bought, while the App Store sheet is up.
    private(set) var buying: StoreItem?
    /// A note for the purchase card (pending, failed, unavailable); nil when there's nothing to say.
    var note: String?
    /// v144: the App Store's product list is being fetched. Until it is, and when it fails (no network, a sandbox
    /// hiccup), the shop still lists every item, with "Price unavailable" and a "Try again" in place of the price.
    private(set) var loading = false
    @ObservationIgnored private var grant: (StoreItem, Bool) -> Void = { _, _ in }
    @ObservationIgnored private var updates: Task<Void, Never>?

    /// `grant(item, bought)`: `bought` is true for a fresh purchase, false when an old one comes back.
    func start(grant: @escaping (StoreItem, Bool) -> Void) {
        self.grant = grant
        updates = Task { [weak self] in
            for await result in Transaction.updates { await self?.handle(result) }
        }
        Task { await load(); await restoreEntitlements() }
    }

    func load() async {
        guard !loading else { return }
        loading = true
        defer { loading = false }
        let ids = StoreItem.allCases.filter(\.isProduct).map(\.productID)
        guard let list = try? await Product.products(for: ids) else { return }
        for p in list { if let k = item(p.id) { products[k] = p } }
    }

    /// The App Store's price in the player's currency, or the tier price until it loads.
    func price(_ k: StoreItem) -> String { products[k]?.displayPrice ?? StoreItem.price(k) }

    /// v144: the price as the shop shows it: the App Store's, "…" while it loads, or "Price unavailable".
    func label(_ k: StoreItem) -> String { products[k]?.displayPrice ?? (loading ? "…" : loc("shop.noPrice")) }

    /// The items' App Store prices added up, in the player's currency ("₺749,98"), for a struck-through "was" price.
    /// nil until every one of them is loaded: a sum in euros next to a price in lira meant nothing.
    func total(_ ks: [StoreItem]) -> String? {
        let ps = ks.compactMap { products[$0] }
        guard !ps.isEmpty, ps.count == ks.count, let first = ps.first else { return nil }
        return ps.reduce(Decimal(0)) { $0 + $1.price }.formatted(first.priceFormatStyle)
    }

    /// How much `k` saves on buying `ks` one by one, in percent, from the App Store's prices (the tier prices until they load).
    func off(_ k: StoreItem, _ ks: [StoreItem]) -> Int {
        let ps = ks.compactMap { products[$0] }
        guard let p = products[k], !ps.isEmpty, ps.count == ks.count else {
            let was = ks.reduce(0) { $0 + $1.euro }
            return was > 0 ? Int(((1 - k.euro / was) * 100).rounded()) : 0
        }
        let was = NSDecimalNumber(decimal: ps.reduce(Decimal(0)) { $0 + $1.price }).doubleValue
        let now = NSDecimalNumber(decimal: p.price).doubleValue
        return was > 0 ? Int(((1 - now / was) * 100).rounded()) : 0
    }

    /// v144: some product the App Store should sell didn't come back (no network, sandbox trouble).
    var missing: Bool { StoreItem.allCases.contains { $0.isProduct && products[$0] == nil } }

    /// Shows the App Store sheet; true once the item is the player's.
    func buy(_ k: StoreItem) async -> Bool {
        note = nil
        if products[k] == nil { await load() }
        guard let p = products[k] else { note = loc("store.unavailable"); return false }
        buying = k
        defer { buying = nil }
        do {
            switch try await p.purchase() {
            case .success(let v):
                guard case .verified(let t) = v else { note = loc("store.failed"); return false }
                grant(k, true)
                await t.finish()
                return true
            case .pending:
                note = loc("store.pending")
            case .userCancelled:
                break
            @unknown default:
                break
            }
        } catch {
            note = loc("store.failed")
        }
        return false
    }

    /// "Restore purchases": asks the App Store to sync, then grants what the Apple ID owns.
    func restore() async {
        try? await AppStore.sync()
        await restoreEntitlements()
    }

    /// v144.1: the items this Apple ID owns (the App Store's current entitlements; StoreKit answers from its cache offline).
    func ownedItems() async -> Set<StoreItem> {
        var owned: Set<StoreItem> = []
        for await result in Transaction.currentEntitlements {
            if case .verified(let t) = result, t.revocationDate == nil, let k = item(t.productID) { owned.insert(k) }
        }
        return owned
    }

    func restoreEntitlements() async {
        for await result in Transaction.currentEntitlements {
            if case .verified(let t) = result, t.revocationDate == nil, let k = item(t.productID) { grant(k, false) }
        }
    }

    private func handle(_ result: VerificationResult<Transaction>) async {
        guard case .verified(let t) = result else { return }
        if t.revocationDate == nil, let k = item(t.productID) { grant(k, true) }
        await t.finish()
    }

    private func item(_ id: String) -> StoreItem? { StoreItem.allCases.first { $0.productID == id } }
}

/// The App Store price for views that aren't on the main actor by type (all SwiftUI drawing runs there).
func storePrice(_ k: StoreItem) -> String { MainActor.assumeIsolated { Shop.shared.price(k) } }
