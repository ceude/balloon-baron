import SwiftUI
import Observation
import BalloonBaronCore

/// Office pages opened from the side buttons on the home screen.
enum Page: String, Identifiable {
    case fleet, crew, bank, market, goals, holding, map, workshop
    var id: String { rawValue }
}

/// A rival's offer waiting for an answer.
struct DealOffer: Equatable {
    var rival: Int
    var bankrupt: Bool
}

/// Owns the running game and persists it after every change.
@Observable
final class GameStore {
    var game: Game?
    /// The report shown after a day ends.
    var report: DayReport?
    /// Hezarfen's message currently on screen.
    var hezarfen: HezMessage?
    /// Chapter ceremony or merger news on screen; these come before Hezarfen.
    var chapter: ChapterNews?
    var merge: MergeNews?
    /// A rival wants one of your pilots (after Hezarfen, like the prototype).
    var poach: PoachOffer?
    /// A struggling rival offers its company, or a bankrupt one its fleet.
    var deal: DealOffer?
    /// The purchase loan's terms card for a rival up for sale.
    var buyLoan: DealOffer?
    /// The menu (save code, new game, sound) and the popularity chart.
    var showMenu = false
    var showRepChart = false
    /// The office page on screen.
    var page: Page?
    /// Asks the home town to glide into the holding tower before the office opens.
    var hqDive = false
    /// Section the page scrolls to when it opens from the town.
    var pageSection: PageSection?
    /// The town's card for the agencies and for buildings that open later.
    var townCard: TownCard?
    /// A parked region whose problem the player is deciding.
    var issueRegion: RegionID?
    /// v143: a parked region whose autopilot report is open (from the holding's Regions page).
    var autoReport: RegionID?
    /// A problem waiting in the region you're in: the camera goes to your office first, the card follows.
    var issueScene = false
    /// The dream-flight intro runs at every launch, like the prototype.
    var showIntro = true
    /// The opening film's lift-off is still playing over the game it has just created: the town and its popups wait.
    var openingFilm = false
    /// v121.5: the film has landed and the town pulls back to day one's view; the controls and popups wait for it.
    var homeIntro: HomeIntro?
    /// v121.10: the opening film is being watched again from Settings, over the running game.
    var replayingOpening = false
    /// Passengers are being gathered (the seat-filling screen before take-off).
    var collecting = false
    /// Passengers riding with you while the flight scene runs.
    var flightPax: Int?
    /// The morning paper on screen (biggest story first).
    var paper: [PaperItem]?
    /// A morning event waiting for your answer.
    var morningEvent: MorningEvent?
    /// Hezarfen's rescue plan, shown when cash first goes below zero.
    var showRescue = false
    /// v133: the holding's rescue or the region's closing, when the bank comes for the last balloon (`showRuin`).
    var showRuin = false
    /// The flagship you fly is in repair: the offer to fly another balloon meanwhile (v110).
    var showTempFlag = false
    /// v114: a rival's order for the workshop, shown in the morning.
    var showFactoryOrder = false
    /// v115: the Grand Tour offer (after the Baron of Cappadocia ceremony, or when a new region is out of reach).
    var showTourOffer = false
    /// v144.1 (App Store): the offer was asked for from a holding desk's sheet (Regions), so it opens over that sheet;
    /// drawn at the app's root it stayed behind it and showed only once the sheet was closed.
    var tourOfferInSheet = false
    /// v118: the hotel whose sale waits for a yes (market card or rescue plan).
    var hotelSale: Hotel?
    /// v118: a bankrupt rival's hotel offered to you (`HotelBargainView`).
    var hotelBargain: HotelBargain?
    /// The Balloon Show's card (v111).
    var showShowCard = false
    /// v123: the family's letter on screen (once, from the morning of day 50).
    var letter = false
    /// v124: Bristol's Night Glow card.
    var showGlowCard = false
    /// v125: a contract company's offer card, or the off-map place's status card.
    enum ContractCard: Equatable { case offer, status, delay }
    var contractCard: ContractCard?
    /// v125: the first offer's scene: the camera at the off-map place, the guide's line on screen (-1: none yet).
    struct ContractScene: Equatable {
        var line = -1
        /// v126: Albuquerque's two-line version for players who already had charter groups in Cappadocia.
        var short = false
        var count: Int { short ? 2 : 4 }
    }
    var contractScene: ContractScene?
    /// v125: the card to bring balloons and pilots into a new region.
    var showTransfer = false
    /// Ask the home screen to open the price sheet (Hezarfen's price lesson).
    var showPriceSheet = false
    /// A new postcard, and the album from the menu.
    var postcard: Achievement?
    var showAlbum = false
    /// A building's upgrade card, the bazaar, and the purchase sheet for one of its items.
    var buildingCard: Building?
    /// v127: a purchase left balloons outside the full hangar: the "no room" card, with how many are outside.
    var hangarFull: Int?
    var showBazaar = false
    var storeItem: StoreItem?
    /// The design studio is open (a sheet): its locked items open their purchase card inside it, over the studio.
    var studioOpen = false
    /// v124.5: a short note that fades by itself ("Clifton sold · +£21,000"), shown by `ToastView`.
    var toast: String?
    private var toastToken = 0

    func showToast(_ text: String) {
        toastToken += 1
        let t = toastToken
        withAnimation(.spring(response: 0.3, dampingFraction: 0.75)) { toast = text }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.7) { [weak self] in
            guard let self, self.toastToken == t else { return }
            withAnimation(.easeOut(duration: 0.25)) { self.toast = nil }
        }
    }
    /// Passengers queueing in the town while they gather (shared by the card and the town canvas).
    let collectScene = CollectScene()
    /// Take-off was pressed: the collect card fades while the jeeps come (observed, unlike `collectScene`).
    var leaving = false
    /// The night between two days, with what lights it up.
    struct Night: Equatable {
        var event: NightEvent?
        /// v132 (TestFlight): tonight's booked show was called off (too few balloons left); the fees that came back.
        var showOff: Int? = nil
    }
    var night: Night?
    /// v116: the Balloon Show's highlights, waiting for the morning: the night as it was, the show's balloons, the
    /// moments it reached and the screen it played on (the pictures are drawn again from these).
    struct ShowShots {
        let state: GameState
        let ids: [Int]
        let moments: [Int]
        let size: CGSize
        let day: Int
    }
    var showShots: ShowShots?
    /// The short flight across the world map when the region changes (`showTravel`).
    struct Travel: Equatable { let from: RegionID, to: RegionID }
    var travel: Travel?

    // MARK: v122 tutorial (`TutorialCoach.swift`)

    /// The guide office's and the influencer agency's screens (`showGuides`, `showAgency`).
    var showGuides = false
    var showAgency = false
    /// The home screen's price sheet is up; the tutorial follows it.
    var priceSheetOpen = false
    /// The price when day one's price step started (`TUTA.p0`).
    @ObservationIgnored var tutP0: Int?
    /// v124.6: passengers expected at the lesson's start price; "more passengers" waits until there are more.
    @ObservationIgnored var tutPax0: Int?
    /// A guided action in progress (`GA`).
    var guided: GuidedAction?
    /// The spots on screen in the root presentation and in the price sheet: id → its button is disabled.
    @ObservationIgnored var rootSpots: [String: Bool] = [:]
    @ObservationIgnored var sheetSpots: [String: Bool] = [:]
    /// The open page scrolls to this spot.
    var tutScroll: TutScroll?
    /// The home town glides to a building (`HOMEF`), and where the canvas drew it.
    var homeFocus: HomeFocus?
    let focusBox = HomeFocusBox()
    @ObservationIgnored var guideTimer: Timer?
    /// A guided action ended: the morning's next card comes once its page or card is closed (`GA_NEXT`).
    @ObservationIgnored var guideNext = false

    /// Anything already covering the home screen; the next popup waits for it.
    var busy: Bool {
        showIntro || openingFilm || homeIntro != nil || replayingOpening || collecting || showShots != nil || hotelSale != nil || hotelBargain != nil || hezarfen != nil || chapter != nil || merge != nil || poach != nil || deal != nil || showMenu
            || townCard != nil || report != nil || flightPax != nil || page != nil || issueRegion != nil || autoReport != nil || paper != nil
            || morningEvent != nil || showRescue || showRuin || showTempFlag || showFactoryOrder || showTourOffer || showShowCard || showGlowCard || postcard != nil || showAlbum || buildingCard != nil || hangarFull != nil || showBazaar || storeItem != nil
            || night != nil || travel != nil || issueScene || buyLoan != nil || showGuides || showAgency || letter
            || contractCard != nil || contractScene != nil || showTransfer
    }

    init() {
        // After launches that crashed before settling, open quietly: no intro and none of the waiting popups;
        // after one more, from yesterday's save. Anything that ran for 15 seconds counts as settled.
        let crashes = LaunchGuard.begin()
        if var state = SaveVault.load(preferPrevious: crashes >= 3) {
            if crashes >= 2 {
                showIntro = false
                state.chapterNews = nil
                state.mergeNews = nil
                state.paper = nil
                state.eventDue = false
                state.newPostcards = []
                state.hezQueue = []
                state.local.poach = nil
            }
            var g = Game(state: state)
            g.startDay()
            game = g
            currentRegion = state.region
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 15) { LaunchGuard.settled() }
        Task { @MainActor [weak self] in Shop.shared.start { k, bought in self?.purchased(k, bought: bought) } }
        #if DEBUG
        applyDemoArguments()
        #endif
    }

    var state: GameState? { game?.state }

    func newGame(company: String, colors: [String]) {
        var g = Game(company: company, colors: colors)
        g.startDay()
        game = g
        save()
        Telemetry.started(company: company)
        // Items bought in an earlier game belong to the Apple ID: they come back.
        Task { await Shop.shared.restoreEntitlements() }
        showNextHezarfen()
    }

    /// Writes happen in order on a background queue, so encoding never stalls a transition.
    private let saveQueue = DispatchQueue(label: "balloonbaron.save", qos: .utility)
    @ObservationIgnored private var pendingSave: DispatchWorkItem?

    /// Saves half a second later: quick changes (a held price button) make one write. The game itself lives in
    /// memory, so nothing waits for the disk; `flushSave` writes at once when it matters.
    func save() {
        pendingSave?.cancel()
        let item = DispatchWorkItem { [weak self] in self?.flushSave() }
        pendingSave = item
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5, execute: item)
    }

    /// Writes now (taking off, at the end of a day, leaving the app).
    func flushSave() {
        pendingSave?.cancel()
        pendingSave = nil
        guard let state = game?.state else { return }
        saveQueue.async { SaveVault.write(state) }
    }

    /// v127: runs a purchase (a balloon, a take-over, a bankrupt fleet); when it leaves more balloons outside the hangar
    /// than before, the "no room in the hangar" card comes up.
    func actBuying(_ f: (inout Game) -> Void) {
        let before = game?.state.outsideCount ?? 0
        var n: Int?
        act { g in
            f(&g)
            n = g.hangarWarn(outsideBefore: before)
        }
        if let n {
            hangarFull = n
            Haptics.warning()
        }
    }

    /// The "no room" card closed; `upgrade` opens the hangar's upgrade card.
    func closeHangarFull(upgrade: Bool) {
        hangarFull = nil
        if upgrade { buildingCard = .hangar } else { showNextHezarfen() }
    }

    /// Runs an action on the game and saves.
    func act(_ f: (inout Game) -> Void) {
        guard var g = game else { return }
        let from = g.state.region
        f(&g)
        // v132 (TestFlight): the holding's goals are met the moment they are reached (the €1 million by a transfer, too)
        g.holdingGoalsNow()
        let chapterDone = g.finishChapterNow()
        game = g
        if g.state.region != from { travel = Travel(from: from, to: g.state.region) }
        currentRegion = g.state.region
        save()
        if chapterDone {
            if let n = g.state.chapterNews { Telemetry.chapterNow(g.state, n) }
            celebrateChapterSoon()
        }
    }

    /// The chapter's goals were just met: the ceremony comes up right away, over an open office page too,
    /// unless a flight, the report, the night or another card is on screen; then it waits its turn.
    private func celebrateChapterSoon() {
        DispatchQueue.main.async { [self] in
            guard let c = game?.state.chapterNews, chapter == nil, !showIntro, !collecting, flightPax == nil, report == nil,
                  night == nil, travel == nil, hezarfen == nil, morningEvent == nil, deal == nil, merge == nil, paper == nil else { return }
            chapter = c
            act { $0.state.chapterNews = nil }
        }
    }

    /// Shows the next popup in the prototype's order (`nextPopup`): chapter ceremony, merger news, the morning
    /// paper, the rescue plan, a morning event, a new postcard, then Hezarfen, a poaching rival and deals.
    func showNextHezarfen() {
        #if DEBUG
        if DemoStudio.store && auto != nil { clearForDemo(); return } // store captures: no card stops the advancing days
        #endif
        // v122: a guided action is running; it calls back when it ends
        guard !busy, guided == nil, let g = game else { return }
        let s = g.state
        if s.ruinPending != nil {
            // v133: the holding's decision comes before anything else
            showRuin = true
            Haptics.warning()
        } else if let c = s.chapterNews {
            chapter = c
            act { $0.state.chapterNews = nil }
        } else if let m = s.mergeNews {
            merge = m
            act { $0.state.mergeNews = nil }
        } else if let p = s.paper, !p.isEmpty, auto != nil {
            // On autopilot the paper waits for the stop.
            auto?.paper += p
            act { $0.state.paper = nil }
            showNextHezarfen()
        } else if let p = s.paper, !p.isEmpty {
            act { paper = $0.readPaper() }
            SoundEngine.shared.play(.tick)
        } else if g.rescueDue {
            act { $0.markRescueShown() }
            showRescue = true
            Haptics.warning()
        } else if !g.tempFlagshipCandidates.isEmpty {
            showTempFlag = true
        } else if s.eventDue == true {
            var e: MorningEvent?
            act { e = $0.drawMorningEvent() }
            if let e { morningEvent = e } else { showNextHezarfen() }
        } else if s.newPostcards?.isEmpty == false {
            act { postcard = $0.nextPostcard() }
            SoundEngine.shared.play(.fanfare)
            Haptics.success()
        } else if s.factoryOrderDue {
            act { $0.markFactoryOrderSeen() }
            showFactoryOrder = true
        } else if auto != nil, let m = s.hezQueue.first, Self.isNews(m) {
            // So does Hezarfen's news.
            auto?.news.append(m)
            act { $0.state.hezQueue.removeFirst() }
            showNextHezarfen()
        } else if !s.hezQueue.isEmpty {
            act { $0.clearRescue() }
            var m: HezMessage?
            act { m = $0.nextHezarfen() }
            // v122: the lessons of new buildings and first jobs are shown, not told
            if case .tip(let t)? = m, guideOK(t) { startGuide(t) } else { hezarfen = m }
        } else if s.contractDelayPending != nil {
            // v126: the charter plane is late: keep the seats or sell them
            contractCard = .delay
        } else if let o = s.local.contracts?.offer, o.seen != s.day, s.contractConfig != nil {
            // v125: after the owner's own lines; the region's first offer comes after its scene
            if s.local.contracts?.scene == true { openContractOffer() } else { startContractScene() }
        } else if let to = s.transferAsk {
            // v125: only on entering
            if to == s.region && (!g.transferBalloons.isEmpty || !g.transferPilots.isEmpty) { showTransfer = true } else {
                act { $0.skipTransfer() }
                showNextHezarfen()
            }
        } else if s.letterDue && auto == nil && travel == nil {
            // v123: the family's letter, once, from the morning of day 50, after Hezarfen's cards
            act { $0.markLetterShown() }
            letter = true
            Telemetry.letter("shown", day: s.day)
        } else if g.liveIssue != nil && s.local.issueSeen != s.day {
            // A problem that waited for you here opens by itself once a day.
            act { _ = $0.liveIssueCardDue() }
            showLiveIssue()
        } else if let p = s.poach {
            // The offer is shown once; it leaves the state so rivals can try again later.
            act { $0.state.poach = nil }
            if s.pilots.contains(where: { $0.id == p.pilotID }), s.rivals.indices.contains(p.rivalIndex), s.rivals[p.rivalIndex].alive {
                poach = p
            } else {
                showNextHezarfen()
            }
        } else if let b = g.pendingHotelBargain {
            hotelBargain = b
        } else if let d = g.pendingDeal {
            act { $0.markDealSeen(d.rival, bankrupt: d.bankrupt) }
            deal = DealOffer(rival: d.rival, bankrupt: d.bankrupt)
        }
    }

    /// Keep the pilot by matching the rival's wage, or let them go.
    func answerPoach(_ offer: PoachOffer, match: Bool) {
        act { g in
            g.state.poach = offer
            g.answerPoach(match: match)
        }
        poach = nil
        showNextHezarfen()
    }

    /// Accept or decline a rival's company or fleet.
    func answerDeal(_ d: DealOffer, accept: Bool) {
        actBuying { g in
            if accept {
                if d.bankrupt { _ = g.buyBankruptFleet(d.rival) } else { _ = g.takeOver(d.rival) }
            } else {
                g.declineDeal(d.rival, bankrupt: d.bankrupt)
            }
        }
        deal = nil
        showNextHezarfen()
    }

    /// Buy with the purchase loan, from its terms card.
    func buyWithLoan(_ d: DealOffer) {
        actBuying { _ = $0.buyWithLoan(d.rival, bankrupt: d.bankrupt) }
        buyLoan = nil
        deal = nil
        showNextHezarfen()
    }

    func closeMenu() {
        showMenu = false
        showNextHezarfen()
    }

    /// Wipes the save and starts over from the intro.
    func startOver() {
        pendingSave?.cancel()
        pendingSave = nil
        saveQueue.async { SaveVault.wipe() }
        game = nil
        currentRegion = .cap
        report = nil
        hezarfen = nil
        chapter = nil
        merge = nil
        poach = nil
        deal = nil
        page = nil
        issueRegion = nil
        autoReport = nil
        collecting = false
        flightPax = nil
        showMenu = false
        showRepChart = false
        openingFilm = false
        homeIntro = nil
        replayingOpening = false
        showIntro = true
        guided = nil
        homeFocus = nil
        guideNext = false
        showGuides = false
        showAgency = false
        priceSheetOpen = false
        tutP0 = nil
        tutPax0 = nil
    }

    /// A save code to continue on another device, and loading one. v121.8 (TestFlight: a late game's code passed 65,000
    /// characters): the JSON is zlib-compressed before base64 and marked "BB1:", about a tenth of the length. Old codes
    /// (plain base64 JSON) still load.
    static let codePrefix = "BB1:"

    var saveCode: String? {
        guard let state = game?.state.forCode(), let data = try? JSONEncoder().encode(state),
              let packed = try? (data as NSData).compressed(using: .zlib) else { return nil }
        return Self.codePrefix + (packed as Data).base64EncodedString()
    }

    @discardableResult
    func load(code: String) -> Bool {
        let text = code.filter { !$0.isWhitespace }
        let raw: Data?
        if text.hasPrefix(Self.codePrefix) {
            raw = Data(base64Encoded: String(text.dropFirst(Self.codePrefix.count)))
                .flatMap { try? ($0 as NSData).decompressed(using: .zlib) as Data }
        } else {
            raw = Data(base64Encoded: text)
        }
        guard let data = raw, let state = try? JSONDecoder().decode(GameState.self, from: data) else { return false }
        var g = Game(state: state)
        g.startDay()
        game = g
        currentRegion = state.region
        save()
        showMenu = false
        // v144.1: a code carries its maker's purchases. Only what this Apple ID owns stays (a buyer can't hand the
        // Grand Tour to a friend), and what it owns comes back as with a new game
        Task {
            let owned = await Shop.shared.ownedItems()
            act { $0.keepPurchases(owned) }
            await Shop.shared.restoreEntitlements()
        }
        showNextHezarfen()
        return true
    }

    // MARK: v125 contracts and the fleet transfer

    func openContractOffer() {
        act { $0.markContractOfferSeen() }
        contractCard = .offer
    }

    /// `ctrScene`: the camera leaves town for the off-map place (3.6 s), the vehicle arrives with its sound, the guide
    /// says four lines ("Skip" goes straight to the card), then the offer card opens there. Once per region.
    func startContractScene() {
        act { $0.markContractScene() }
        let T = ContractTown.shared
        T.cine = true
        T.cineArrive = nil
        contractScene = ContractScene(short: state?.contractSceneShort ?? false)
        let kind = state?.contractConfig?.kind
        // v126: the plane's sound runs with its landing (v141.6: the Mara's bush plane too); once per region (v141.6)
        DispatchQueue.main.asyncAfter(deadline: .now() + (kind == .plane || kind == .bush ? 1.6 : 2.4)) {
            if self.contractScene != nil, let k = kind, let e = self.state?.contractSceneEvent { T.sound(e, k) }
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.6) {
            if self.contractScene != nil { self.contractScene?.line = 0 }
        }
    }

    /// The guide's next line, or the card after the last ("Skip": straight to the card).
    func nextContractLine(skip: Bool = false) {
        guard var cs = contractScene else { return }
        cs.line = skip ? cs.count : cs.line + 1
        if cs.line >= cs.count {
            cs.line = -2
            contractScene = cs
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { if self.contractScene != nil { self.openContractOffer() } }
        } else {
            contractScene = cs
        }
    }

    /// The offer's answer or the status card is closed; after the scene the camera goes back to town.
    func closeContractCard() {
        contractCard = nil
        if contractScene != nil {
            contractScene = nil
            ContractTown.shared.cine = false
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { self.showNextHezarfen() }
        } else {
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { self.showNextHezarfen() }
        }
    }

    func closeTransfer(balloons: [Int]?, pilots: [Int]) {
        if let b = balloons { act { $0.applyTransfer(balloons: b, pilots: pilots) } } else { act { $0.skipTransfer() } }
        showTransfer = false
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.showNextHezarfen() }
    }

    func dismissHezarfen() {
        hezarfen = nil
        showNextHezarfen()
    }

    func closePaper() {
        paper = nil
        showNextHezarfen()
    }

    func answerEvent(_ e: MorningEvent, accept: Bool) {
        act { g in
            if let o = g.answerEvent(e, accept: accept) { g.state.hezQueue.insert(.eventOutcome(o), at: 0) }
        }
        morningEvent = nil
        showNextHezarfen()
    }

    func answerHotelBargain(buy: Bool) {
        act { _ = $0.answerHotelBargain(buy: buy) }
        hotelBargain = nil
        showNextHezarfen()
    }

    /// The hotel sale's yes: on the rescue card it counts as one of its moves.
    func confirmHotelSale() {
        guard let h = hotelSale else { return }
        hotelSale = nil
        if showRescue { rescueMove { _ = $0.sellHotel(h) } } else { act { _ = $0.sellHotel(h) } }
    }

    /// A move on the rescue card; the card closes once cash is back above zero.
    func rescueMove(_ f: (inout Game) -> Void) {
        var done = false
        act { g in
            f(&g)
            done = g.rescueStepDone()
        }
        if done { closeRescue() }
    }

    func closeRescue() {
        showRescue = false
        showNextHezarfen()
    }

    /// v133: the report's "Decide": the holding's rescue card.
    func openRuin() {
        report = nil
        showRuin = true
        Haptics.warning()
    }

    /// v133: the holding pays (the day goes on to its night, as from the report) or the region closes (the player goes on
    /// in the region with the biggest fleet, or a new company starts here when it was the only one).
    func answerRuin(rescue: Bool) {
        guard let s = state, s.ruinPending != nil else { showRuin = false; return }
        let region = s.region.rawValue
        if rescue {
            let cost = s.rescueQuote.cost
            var ok = false
            act { ok = $0.acceptHoldingRescue() }
            guard ok else { return }
            showRuin = false
            Telemetry.send("ruin.rescued", value: Double(cost), ["region": region])
            SoundEngine.shared.play(.coin)
            closeReport()
        } else {
            act { $0.closeRegion() }
            showRuin = false
            Telemetry.send("ruin.closed", value: Double(s.day), ["region": region])
            showNextHezarfen()
        }
    }

    /// The morning's order card: take it (the line is the rival's for a few days) or leave it.
    func answerFactoryOrder(_ yes: Bool) {
        act { g in if yes { _ = g.acceptFactoryOrder() } else { g.declineFactoryOrder() } }
        showFactoryOrder = false
        showNextHezarfen()
    }

    /// Yes flies `id` until the flagship is repaired; no (nil) leaves the flagship and lets pilots fly the rest.
    /// Either way the offer is made once per repair.
    func answerTempFlag(_ id: Int?) {
        act { g in
            g.markTempFlagshipAsked()
            if let id { g.flyTempFlagship(id) }
        }
        showTempFlag = false
        showNextHezarfen()
    }

    func closePostcard() {
        postcard = nil
        showNextHezarfen()
    }

    /// The free gift taken from the bazaar.
    func takeGift(_ k: StoreItem) {
        act { $0.grantStoreItem(k) }
        SoundEngine.shared.play(.coin)
        storeItem = nil
    }

    /// The App Store says an item is the player's: a fresh purchase (`bought`), or one restored to this game.
    func purchased(_ k: StoreItem, bought: Bool) {
        guard let s = state, !s.owned(k) else { return }
        act { $0.grantStoreItem(k) }
        if bought {
            Telemetry.bought(k, day: s.day)
            SoundEngine.shared.play(.coin)
            Haptics.success()
            if storeItem == k { storeItem = nil }
        }
    }

    /// Hezarfen's bazaar lesson ends at the bazaar.
    func dismissHezarfen(openBazaar: Bool, openShow: Bool = false, openPrice: Bool = false) {
        hezarfen = nil
        if openBazaar { showBazaar = true } else if openShow { showShowCard = true } else if openPrice { showPriceSheet = true } else { showNextHezarfen() }
    }

    func closeShowCard() {
        showShowCard = false
        showNextHezarfen()
    }

    /// The letter was put away: the morning goes on.
    func closeLetter() {
        letter = false
        showNextHezarfen()
    }

    func closeGlowCard() {
        showGlowCard = false
        showNextHezarfen()
    }

    func dismissPopup() {
        if let c = chapter, c.region == state?.region { act { $0.chapterStarted(c.index + 1) } }
        chapter = nil
        merge = nil
        showNextHezarfen()
    }

    // MARK: Town

    /// A tapped building: its office page (scrolled to its section), its card, or the goals.
    /// The holding opens like the prototype's `openHQ`: from the home screen the town first glides to the tower
    /// and dives into it (`HomeTownView` watches `hqDive`), then the office floor opens.
    func openHolding() {
        if page == nil, morningEvent == nil, !collecting { hqDive = true } else { page = .holding }
    }

    func tapTown(_ tap: TownTap) {
        switch tap {
        case .page(.holding, _):
            openHolding()
        case .page(let p, let section):
            pageSection = section
            page = p
        case .card(let c):
            townCard = c
        case .goals:
            page = .goals
        case .building(let b):
            buildingCard = b
        case .bazaar:
            showBazaar = true
        case .guides:
            showGuides = true
        case .agency:
            showAgency = true
        }
    }

    /// The guide office's or the agency's screen closed.
    func closeOffers() {
        showGuides = false
        showAgency = false
        showNextHezarfen()
    }

    func closeBuildingCard() {
        buildingCard = nil
        showNextHezarfen()
    }

    func closeBazaar() {
        showBazaar = false
        showNextHezarfen()
    }

    func closeTownCard() {
        townCard = nil
        showNextHezarfen()
    }

    /// Scrolls a page that opened from the town to the building's section.
    func scrollToSection(_ proxy: ScrollViewProxy) {
        guard let s = pageSection else { return }
        pageSection = nil
        DispatchQueue.main.async { proxy.scrollTo(s, anchor: .top) }
    }

    /// `issueScene`: the camera flies to your office (pilots asking for a raise wave placards there) and the
    /// decision card comes up as the glide (0.65 s, `TownView.renderEvent`) settles.
    /// v141.4 (TestFlight): it used to wait three and a half seconds, so the camera sat still on the office for nearly
    /// three seconds before anything happened; the card's 0.25 s fade now starts just before the glide ends.
    static let issueCardDelay = 0.5

    func showLiveIssue() {
        guard let g = game, g.liveIssue != nil else { return }
        let r = g.state.region
        page = nil
        collectScene.from = nil
        issueScene = true
        DispatchQueue.main.asyncAfter(deadline: .now() + Self.issueCardDelay) { [self] in
            guard issueScene, game?.liveIssue != nil, game?.state.region == r else { issueScene = false; return }
            issueRegion = r
        }
    }

    func closePage() {
        pageSection = nil
        page = nil
        issueRegion = nil
        showNextHezarfen()
    }

    /// Moves to another region (or into a new one) and closes the office pages.
    func goTo(_ r: RegionID) {
        // v144.1: also a region already entered (a loaded code, a refunded Grand Tour) needs the Grand Tour to go back
        if let s = state, s.needsPack(r) { showTourOffer = true; return }
        page = nil
        issueRegion = nil
        autoReport = nil
        act { g in
            if g.state.owns(r) { g.switchRegion(r) } else { _ = g.enterRegion(r) }
        }
        showNextHezarfen()
    }

    func startCollect() {
        collectScene.reset()
        leaving = false
        collecting = true
    }

    /// Take-off: the card goes, the jeeps come and go (about 3.5 s), then the flight.
    func leaveCollect() {
        guard collectScene.leaveDate == nil else { return }
        guard collectAnimation else { fly(); return }
        collectScene.leaveDate = Date()
        withAnimation(.easeOut(duration: 0.3)) { leaving = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.5) { [weak self] in self?.fly() }
    }

    /// The intro balloon has left the screen.
    /// The opening film is over: the town comes up, and what waits for the new company with it.
    func finishOpening() {
        openingFilm = false
        showNextHezarfen()
    }

    /// The film landed: the town pulls back from its last frame; the controls come in after, then Hezarfen.
    /// `popups`: false when the film was watched again from Settings, so the game comes back exactly as it was.
    func startHomeIntro(_ h: HomeIntro, popups: Bool = true) {
        homeIntro = h
        DispatchQueue.main.asyncAfter(deadline: .now() + max(0, h.start.timeIntervalSinceNow) + HomeIntro.dur) { [weak self] in
            guard let self, self.homeIntro == h else { return }
            withAnimation(.easeOut(duration: 0.6)) { self.homeIntro = nil }
            if popups { DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { [weak self] in self?.showNextHezarfen() } }
        }
    }

    /// v121.10 (`replayOpening`): the opening film again from Settings, over the running game. Nothing in the game
    /// changes: no new game, no new day, no popups.
    func replayOpening() {
        guard game != nil, !replayingOpening, OpeningLoader.supported else { return }
        showMenu = false
        replayingOpening = true
        OpeningLoader.shared.preload()
    }

    /// `replayDone`: the film is over (or couldn't play); the game is back as it was.
    func finishReplay() {
        replayingOpening = false
        OpeningLoader.shared.release()
    }

    func finishIntro() {
        showIntro = false
        Telemetry.introDone(state)
        showNextHezarfen()
    }

    func cancelCollect() {
        collecting = false
        leaving = false
    }

    func fly(skip: Bool = false) {
        collecting = false
        leaving = false
        var selfPax: Int?
        act { selfPax = $0.launch(skip: skip) }
        flushSave()
        // On autopilot the crew flies the flagship too: no flight scene.
        if let selfPax, auto == nil { flightPax = selfPax } else { endDay(nil) }
    }

    func endDay(_ result: FlightResult?) {
        flightPax = nil
        var r: DayReport?
        act { r = $0.finishDay(flight: result) }
        flushSave()
        if let s = state {
            GameCenter.report(s)
            if let result, result.landing != .cancel { Telemetry.flight(result, s) }
            if let r { Telemetry.dayEnded(s, r) }
        }
        if auto != nil, let r { autoDay(r); return }
        report = r
    }

    /// Settings switch for the night scene (v110); off, the night still passes (its event makes the paper).
    static let nightSceneKey = "nightScene"
    /// Settings switch for the boarding scene (v110): passengers walking up and the jeeps. Off, the card still shows
    /// where the passengers came from and who flies, filled at once, and take-off follows without the jeeps.
    static let collectSceneKey = "collectScene"
    var collectAnimation: Bool { UserDefaults.standard.object(forKey: Self.collectSceneKey) as? Bool ?? true }

    /// "Go to the morning" on the report plays the night first, unless the player switched the night scene off.
    func closeReport() {
        var ev: NightEvent?
        let off = report.flatMap(Self.showOff)
        act { ev = $0.startNight() }
        // A paid Balloon Show always plays (v124: and Bristol's Night Glow); other nights follow the setting.
        let show: Bool = { if case .show? = ev { return true }; return BristolNight.kind(ev) == .glow }()
        if !show && UserDefaults.standard.object(forKey: Self.nightSceneKey) as? Bool == false {
            report = nil
            endNight()
            return
        }
        night = Night(event: ev, showOff: off)
        report = nil
    }

    /// v132: the fees that came back when tonight's show was called off (the report's money line), if it was.
    static func showOff(_ r: DayReport) -> Int? {
        guard r.events.contains(where: { if case .showCancelled = $0 { return true }; return false }) else { return nil }
        return r.ledger.showRefund ?? 0
    }

    /// The night's camera, handed to the home town as the morning comes (`HomeTownView` takes it).
    var morningCamera: TownViewport?

    func endNight(camera: TownViewport? = nil, shots: ShowShots? = nil) {
        morningCamera = camera
        showShots = shots
        night = nil
        act { $0.startDay() }
        showNextHezarfen()
        // After the morning's first card has had its chance.
        if auto != nil { DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in self?.autoCheck() } }
    }

    // MARK: Autopilot (v117)

    /// "⏩ Advance" (prototype `AUTO`), once the company is big (`GameState.autopilotOK`): the days play by
    /// themselves, the crew flying the flagship too. Red days are skipped and the nights pass without their scene,
    /// except a Balloon Show, which always plays to its end. It stops when anything wants a decision (a card, a goal,
    /// a deal, one of Hezarfen's lessons, the show's highlights), when the cash would last less than three days, when
    /// the license needs your flight, after `Rules.autopilotDays` days, or on a tap. The paper and Hezarfen's news
    /// don't stop it (with 35 balloons there is a story nearly every morning): they wait and come up at the stop, and
    /// accidents are only counted.
    struct AutoRun {
        var left = Rules.autopilotDays
        var days = 0, net = 0, accidents = 0
        var paper: [PaperItem] = []
        var news: [HezMessage] = []
        var why: AutoStop?
    }
    enum AutoStop: String { case tapped, days, cash, license, waiting, show, over, bank }
    /// The strip over the day's buttons: the day running (`net` nil while it flies), its result, or why it stopped.
    struct AutoNote: Equatable {
        var day: Int
        var net: Int?
        var stop: AutoStop? = nil
        var days = 0
        var accidents = 0
    }
    var auto: AutoRun?
    var autoNote: AutoNote?

    func startAuto() {
        guard auto == nil, let s = state, s.autopilotOK, !busy else { return }
        auto = AutoRun()
        Telemetry.send("auto.started", value: Double(s.day))
        autoStep()
    }

    private func autoStep() {
        guard auto != nil, let s = state else { return }
        guard s.licenseValid else { stopAuto(.license); return }
        auto?.left -= 1
        autoNote = AutoNote(day: s.day, net: nil)
        var pace = 0.45
        #if DEBUG
        if DemoStudio.store { pace = 2.5 } // store captures: each day's takings stay on the strip long enough to photograph
        #endif
        DispatchQueue.main.asyncAfter(deadline: .now() + pace) { [weak self] in
            guard let self, self.auto != nil, let s = self.state else { return }
            #if DEBUG
            if DemoStudio.store { self.clearForDemo() }
            #endif
            if self.busy { self.stopAuto(.waiting); return }
            self.fly(skip: s.weather?.flag == .red || s.flyingToday.isEmpty)
        }
    }

    /// The day is done (instead of the report): count it, note a reason to stop, then the night.
    private func autoDay(_ r: DayReport) {
        guard var a = auto, let s = state else { return }
        a.days += 1
        a.net += r.net
        let L = r.ledger
        if L.repairs > 0 || L.compensation > 0 { a.accidents += 1 }
        let cost = L.fuel + L.wages + L.upkeep + L.insurance + L.loans
        if s.over { a.why = .over } else if s.cash < cost * 3 { a.why = .cash } else if a.left <= 0 { a.why = .days }
        auto = a
        autoNote = AutoNote(day: r.day, net: r.net)
        if s.over {
            stopAuto(.over)
            report = r
            return
        }
        // v133: the bank is after the flagship, or the holding has to decide
        if s.ruinPending != nil || s.flagshipNext {
            stopAuto(.bank)
            report = r
            return
        }
        // v132 (TestFlight): a booked show called off (too few balloons after the day's accidents) stops the run and
        // shows the day's report with the reason, instead of passing in silence
        if Self.showOff(r) != nil {
            report = r
            stopAuto(.waiting)
            return
        }
        var ev: NightEvent?
        act { ev = $0.startNight() }
        if case .show? = ev { night = Night(event: ev) } else if BristolNight.kind(ev) == .glow { night = Night(event: ev) } else { endNight() }
    }

    private func autoCheck() {
        guard let a = auto else { return }
        #if DEBUG
        if DemoStudio.store { clearForDemo() } // store captures: the days keep advancing past every card
        #endif
        if let why = a.why { stopAuto(why); return }
        if showShots != nil { stopAuto(.show); return }
        if busy { stopAuto(.waiting); return }
        autoStep()
    }

    /// Stops, puts back what waited (the paper, the last three pieces of Hezarfen's news) and shows the tally.
    func stopAuto(_ why: AutoStop) {
        guard let a = auto else { return }
        auto = nil
        act { g in
            if !a.paper.isEmpty { g.state.paper = (g.state.paper ?? []) + a.paper }
            g.state.hezQueue.append(contentsOf: a.news.suffix(3))
        }
        let note = AutoNote(day: state?.day ?? 0, net: a.net, stop: why, days: a.days, accidents: a.accidents)
        autoNote = note
        Telemetry.send("auto.stopped", value: Double(a.days), ["why": why.rawValue])
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.8) { [weak self] in if self?.autoNote == note { self?.autoNote = nil } }
        save()
        if !busy { showNextHezarfen() }
    }

    /// Hezarfen's messages that are news, not lessons or offers: on autopilot they wait for the stop.
    static func isNews(_ m: HezMessage) -> Bool {
        switch m {
        case .winterComing, .spring, .rainsComing, .rainsOver, .entrant, .fiestaStarted, .festivalStarted, .eventOutcome, .praise, .deed, .milestone,
             .boss, .flagshipBack, .rescued, .inspector, .record, .celebritySigned, .cargoArrived, .hangarFull, .hangarOutside: return true
        default: return false
        }
    }

    #if DEBUG
    func resetForTesting() { startOver() }

    #if DEBUG
    /// Store captures (`-demoStore`): every card the morning brought goes away unanswered.
    func clearForDemo() {
        deal = nil; buyLoan = nil; poach = nil; hezarfen = nil; postcard = nil; paper = nil; morningEvent = nil
        chapter = nil; merge = nil; letter = false; contractCard = nil; contractScene = nil; hotelSale = nil
        hotelBargain = nil; showShowCard = false; showGlowCard = false; showTempFlag = false; showRescue = false
        showFactoryOrder = false; showTourOffer = false; tourOfferInSheet = false; townCard = nil; guided = nil; showShots = nil
        game?.state.local.reviews.removeAll { $0.stars < 4 } // the review ticker shows the happy ones
        game?.state.weather?.flag = .green // every advanced day flies
        game?.state.mergeNews = nil
        game?.state.chapterNews = nil
        game?.state.hezQueue = []
        game?.state.newPostcards = []
    }
    #endif
    #endif
}
