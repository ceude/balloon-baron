import Foundation

extension RegionState {
    /// The region as the save code carries it: the eight reviews on screen and the sixty days of the chart.
    func forCode() -> RegionState {
        var r = self
        r.reviews = Array(reviews.prefix(8))
        r.repHistory = Array(repHistory.suffix(60))
        return r
    }
}

extension GameState {
    /// v124.3: the state the save code carries. It leaves out what the game rebuilds or never shows again:
    /// tomorrow's paper, reviews past the eight on screen, the reputation history past the sixty days in the chart.
    /// Every key stays present, so a trimmed state decodes like a full one.
    public func forCode() -> GameState {
        var s = self
        s.paperNext = nil
        s.local = local.forCode()
        for (id, p) in parked { s.parked[id]?.state = p.state.forCode() }
        return s
    }
}

extension Game {
    /// v144.1: a loaded save code keeps only the purchases the loading Apple ID owns (`owned`, the App Store's current
    /// entitlements). A code carries the store items of whoever made it; without this, a buyer could hand the Grand Tour
    /// and every pack to anyone. The free gift stays; a pack's items stay with the pack or the Founder Pack, the
    /// Founder Pack's items with it or the Supporter Edition, which also holds the Grand Tour. In a region that now needs
    /// the Grand Tour you are back in Cappadocia; the region stays yours and opens again once the Grand Tour is.
    public mutating func keepPurchases(_ owned: Set<StoreItem>) {
        let supporter = owned.contains(.supporter), founder = supporter || owned.contains(.founder)
        func keeps(_ k: StoreItem) -> Bool {
            if k.gift || owned.contains(k) { return true }
            if let p = k.pack, owned.contains(p) || founder { return true }
            if founder && StoreItem.bundle.contains(k) { return true }
            return supporter && (k == .founder || k == .worldTour)
        }
        if let st = state.store { state.store = st.filter { keeps($0.key) } }
        if state.needsPack(state.region) { switchRegion(.cap) }
    }
}
