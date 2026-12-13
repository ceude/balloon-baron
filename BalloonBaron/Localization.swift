import Foundation
import BalloonBaronCore

/// Looks up `key` in Localizable.xcstrings and fills `%@` / `%1$@` placeholders.
func loc(_ key: String, _ args: CVarArg...) -> String {
    let format = Bundle.main.localizedString(forKey: key, value: nil, table: nil)
    return args.isEmpty ? format : String(format: format, locale: .current, arguments: args)
}

/// The region on screen. `GameStore` keeps it in sync so money and local names follow the region.
var currentRegion: RegionID = .cap

/// Money of the region you're playing (euros in Cappadocia, dollars in Albuquerque), without cents,
/// in the player's locale (€1.213, 1.213 €, $1,213…).
func eur(_ n: Int) -> String {
    n.formatted(.currency(code: currentRegion.currency).precision(.fractionLength(0)))
}

/// Money in a given region's currency (e.g. what a region you haven't entered yet starts with).
func money(_ n: Int, in r: RegionID) -> String {
    n.formatted(.currency(code: r.currency).precision(.fractionLength(0)))
}

/// Holding money, always euros.
func eurH(_ n: Int) -> String {
    n.formatted(.currency(code: "EUR").precision(.fractionLength(0)))
}

func percent(_ x: Double) -> String { x.formatted(.percent.precision(.fractionLength(0))) }

func starsValue(_ stars: Double) -> String {
    stars.formatted(.number.precision(.fractionLength(1))) + "★"
}

func num(_ n: Int) -> String { n.formatted() }

func starsText(_ rep: Double) -> String {
    Rules.stars(rep).formatted(.number.precision(.fractionLength(1))) + "★"
}

/// Some names differ per region: Albuquerque has its own hotels, sponsors and valley mission.
private func regional(_ key: String, _ local: Bool = true) -> String {
    local && currentRegion != .cap ? loc("\(currentRegion.rawValue).\(key)") : loc(key)
}

extension Mission {
    var title: String { regional("mission.\(rawValue)", self == .valley) }
    var detail: String { regional("mission.desc.\(rawValue)", self == .valley) }
}
extension Hotel { var title: String { regional("hotel.\(rawValue)") } }
extension Sponsor { var title: String { regional("sponsor.\(rawValue)") } }
extension RegionID { var title: String { loc("region.\(rawValue)") } }
extension RecordAttempt {
    var title: String { loc("record.\(rawValue)") }
    var detail: String { loc("record.\(rawValue).d") }
}
extension AdShape { var title: String { loc("adshape.\(rawValue)") } }
extension MapPin {
    var title: String { mystery ? loc("map.soon") : loc("pin.\(rawValue)") }
    var land: String { loc("pin.\(rawValue).land") }
}
/// Bazaar patterns are named like their bazaar item (`store.<id>`), the others `pattern.<id>`.
extension Pattern { var title: String { storeItem.map { loc("store.\($0.rawValue)") } ?? loc("pattern.\(rawValue)") } }
extension Office {
    var title: String { loc("office.\(rawValue)") }
    var perk: String { loc("office.\(rawValue).perk") }
    /// v137: each city's landmark: Istanbul the Bosphorus Bridge, New York the Statue of Liberty, Seoul N Seoul Tower,
    /// Tokyo Skytree, Dubai the Burj Khalifa, Paris the Eiffel Tower.
    var glyph: LineGlyph.Kind { [.bosphorus, .liberty, .namsan, .skytree, .burj, .bigBen][Office.allCases.firstIndex(of: self)!] }
}
extension Design {
    var title: String { gift?.title ?? (name.isEmpty ? "\(pattern.title) \(number)" : name) }
}
extension EnvelopeShape { var title: String { storeItem.title } }
extension StoreItem { var title: String { loc("store.\(rawValue)") } }
extension PilotTrait {
    var title: String { loc("trait.\(rawValue)") }
    var detail: String { loc("trait.\(rawValue).d") }
}
extension Building {
    var title: String { loc("building.\(rawValue)") }
    /// What level `n` (2 or 3) is called and does.
    func levelTitle(_ n: Int) -> String { loc("building.\(rawValue).\(n)") }
    func levelDetail(_ n: Int) -> String { loc("building.\(rawValue).\(n).d") }
}
extension Achievement {
    var title: String { loc("ach.\(rawValue)") }
    var detail: String { loc("ach.\(rawValue).d") }
}
extension HoldingGoal { var title: String { loc("hgoal.\(rawValue)") } }
extension MorningEvent {
    var title: String { loc("event.\(rawValue).title") }
}
func festivalName(_ i: Int) -> String { loc("festival.\(i)") }
extension Chapter {
    var title: String { loc("chapter.\(id)") }
    var award: String { loc("chapter.\(id).award") }
}
extension Issue {
    var title: String { loc("issue.\(rawValue)") }
    var body: String { loc("issue.\(rawValue).body") }
    var hezarfen: String { loc("issue.\(rawValue).hez") }
    func option(_ c: Choice) -> String { loc("issue.\(rawValue).\(c == .a ? "a" : "b")") }
    func note(_ c: Choice) -> String { loc("issue.\(rawValue).\(c == .a ? "a" : "b").note") }
    /// What the choice does in the region you're in (the hotel payment reads the same either way).
    func liveNote(_ c: Choice) -> String { self == .hotel && c == .a ? note(c) : loc("issue.\(rawValue).\(c == .a ? "a" : "b").live") }
}
func celebrityName(_ i: Int) -> String { loc("celebrity.\(i)") }

/// v125: a list of names in the player's language ("A and B", "A und B" …).
func listText(_ names: [String]) -> String { names.formatted(.list(type: .and)) }

/// v125: the day of the week (day 1 is a Monday), long and short.
func weekdayName(_ d: Int) -> String { loc("weekday.\(weekday(d))") }
func weekdayShort(_ d: Int) -> String { loc("weekday.short.\(weekday(d))") }

extension ContractOwner {
    var title: String { loc("ctr.\(rawValue).name") }
    var role: String { loc("ctr.\(rawValue).title") }
    var short: String { loc("ctr.\(rawValue).short") }
}

/// v125: a contract owner's line with its blanks filled: {n} people, {d} first day, {e} last day, {len} days,
/// {wd} the first day's weekday, {p} price per head, {r} the rival (`ctrLine`).
func ctrText(_ w: ContractOwner, _ key: String, n: Int = 0, day: Int = 0, len: Int = 1, price: Int = 0, rival: String = "") -> String {
    var t = loc("ctr.\(w.rawValue).\(key)")
    let vals = ["{n}": num(n), "{d}": num(day), "{e}": num(day + len - 1), "{len}": num(len), "{wd}": weekdayName(day), "{p}": eur(price), "{r}": rival]
    for (k, v) in vals { t = t.replacingOccurrences(of: k, with: v) }
    return t
}

extension Goal {
    func label(region: RegionID) -> String {
        switch kind {
        case .ctrDone: loc(target >= 3 ? "goal.ctrDoneAny.\(region.rawValue)" : "goal.ctrDone.\(region.rawValue)", num(Int(target)))
        case .balloons: loc("goal.balloons", num(Int(target)))
        case .seats: loc("goal.seats", num(Int(target)))
        case .pilots: loc("goal.pilots", num(Int(target)))
        case .hotelDeal where target > 1: loc("goal.hotelDeals", num(Int(target)))
        case .bldMast where target > 2: loc("goal.bldMastLevel", num(Int(target)))
        case .bldHangar where target > 2: loc("goal.bldHangarLevel", num(Int(target)))
        case .stars: loc("goal.stars", starsValue(target))
        case .cash: loc("goal.cash", eur(Int(target)))
        case .hotelOwn: loc("goal.hotelOwn", num(Int(target)))
        case .share: loc("goal.share", percent(target))
        case .xl: loc("goal.xl", bname(region.xlName))
        case .fiesta where region == .lux || region == .bri || region == .mara: loc("goal.fiesta.\(region.rawValue)")
        default: loc("goal.\(kind.rawValue)")
        }
    }
}

extension GameState {
    /// "3/5", "4.2★ / 4.8★", "done" … A reached goal reads "5/5", never "7/5": the tick says it's done.
    func progressText(_ g: Goal) -> String {
        let v = min(value(g.kind), g.target)
        if g.kind.yesNo { return loc(value(g.kind) >= g.target ? "goal.done" : "goal.notYet") }
        switch g.kind {
        case .stars: return "\(starsValue(v)) / \(starsValue(g.target))"
        case .cash: return "\(eur(Int(v))) / \(eur(Int(g.target)))"
        case .share: return "\(percent(v)) / \(percent(g.target))"
        case .seats, .pilots:
            // v125: balloons and pilots brought from home don't count
            let t = "\(num(Int(v)))/\(num(Int(g.target)))"
            let brought = g.kind == .seats ? local.balloons.contains { $0.imported != nil } : local.pilots.contains { $0.imported != nil }
            return brought && Transfer.local ? loc("goal.excludingBrought", t) : t
        default: return "\(num(Int(v)))/\(num(Int(g.target)))"
        }
    }
}
extension PilotLevel { var title: String { loc("level.\(rawValue)") } }

extension BalloonSize { var title: String { loc("size.\(rawValue)") } }
extension Factory {
    /// The workshop's level names: design, then the small, medium and large lines.
    static func levelTitle(_ lv: Int) -> String { loc("factory.level\(min(max(lv, 1), 4))") }
}

/// Balloon names are saved as the core's lists have them; the few that are words or Turkish spellings are
/// shown per language (older saves keep working, and a language switch renames them too).
private let balloonNameKeys: [String: String] = [
    "Şafak": "dawn", "Güvercin": "dove", "Kapadokya Yıldızı": "capStar", "Fiesta Yıldızı": "fiestaStar", "Teb Yıldızı": "thebesStar", "Avon Yıldızı": "avonStar", "Mara Yıldızı": "maraStar",
    "Hatşepsut": "hatshepsut", "İsis": "isis", "File": "philae", "Teb": "thebes", "Abidos": "abydos", "Amon": "amun", "Kurna": "qurna"
]
func bname(_ raw: String) -> String {
    if let k = balloonNameKeys[raw] { return loc("bname.\(k)") }
    // v127: once the region's name list is used up the core names a balloon "Balloon <id>"; it reads in the player's language.
    if raw.hasPrefix("Balloon "), let id = Int(raw.dropFirst(8)) { return loc("balloon.default", String(id)) }
    return raw
}
extension Balloon { var title: String { bname(name) } }

extension Flag {
    var title: String { loc("flag.\(rawValue)") }
    var note: String { loc("flag.note.\(rawValue)") }
}

/// v113: Hezarfen on the Founder Pack, naming the flagship's new shape when it got one.
private func founderPackText(_ n: Int, _ b: String?, _ k: StoreItem?) -> String {
    guard let b, let k else { return loc("hez.founderPack", num(n)) }
    return loc("hez.founderPack.balloon", num(n), k.title, bname(b))
}

extension HezMessage {
    var text: String {
        switch self {
        case .tip(let t): loc("hez.\(t.rawValue)")
        case .winterComing: loc("hez.winterComing")
        case .spring: loc("hez.spring")
        case let .rainsComing(long, days): loc(long ? "hez.rainsLong" : "hez.rainsShort", num(days))
        case .rainsOver: loc("hez.rainsOver")
        case .entrant(let e): loc("hez.entrant.\(e.rawValue)")
        case .holdingOpened: loc("hez.holdingOpened")
        case .enteredRegion(let r): loc("hez.entered.\(r.rawValue)", eur(r.startCash))
        case .fiestaStarted: loc(currentRegion == .lux || currentRegion == .bri || currentRegion == .mara ? "hez.fiestaStarted.\(currentRegion.rawValue)" : "hez.fiestaStarted")
        case let .regionIssue(r, i): loc("hez.regionIssue", r.title, i.body)
        case .officeOpened(let o): loc("hez.officeOpened", o.title) + " " + o.perk.replacingOccurrences(of: "\n", with: " · ")
        case .allOffices: loc("hez.allOffices")
        case .sixOffices: loc("hez.sixOffices")
        case .celebritySigned(let i): loc("hez.celebritySigned", celebrityName(i))
        case let .boss(r, line): loc("boss.\(r.rawValue).\(line.rawValue)")
        case .festivalStarted(let i): loc("hez.festival.\(i)")
        case .eventOutcome(let o): loc("outcome.\(o.rawValue)")
        case let .bazaarGift(k, b): b.map { loc("hez.bazaarGift", k.title, bname($0)) } ?? loc("hez.bazaarGift.noBalloon", k.title)
        case let .founderPack(n, b, k):
            founderPackText(n, b, k)
        case .rescued: loc("hez.rescued")
        case .factoryOpened: loc("hez.factoryOpened", percent(Rules.factoryDiscount))
        case .worldBaron: loc("hez.worldBaron")
        case .praise(let p): loc("hez.praise.\(p.rawValue)")
        case .guideHello(let r): loc("guide.\(r.rawValue).hello")
        case .deed(let d): loc("hez.deed.\(d.rawValue)")
        case .milestone(let d): Game.milestones.contains(d) ? loc("hez.milestone.\(d)") : loc("hez.milestone.more", num(d))
        case let .inspector(visit, names, fine):
            loc("insp.\(visit).\(names.count == 1 ? "one" : "many")", names.map(bname).joined(separator: ", "), eur(fine))
        case let .record(k, success): loc(success ? "record.success" : "record.fail", k.title)
        case .flagshipBack(let name): loc("hez.flagshipBack", bname(name))
        case let .contract(w, line, n, price):
            line == .redCancel ? loc("ctr.redCancel") : ctrText(w, line.rawValue, n: n, price: price)
        case let .transferBrought(ps, bs, day):
            [ps.isEmpty ? nil : loc("hez.xfer.pilots", listText(ps)),
             bs.isEmpty ? nil : loc("hez.xfer.balloons", listText(bs.map(bname)), num(day))].compactMap { $0 }.joined(separator: "; ")
                + ". " + loc("hez.xfer.end", currentRegion.title)
        case .cargoArrived(let bs): loc("hez.cargoArrived", listText(bs.map(bname)))
        case .contractDelayIntro: loc(currentRegion == .mara ? "ctr.mara.delayIntro" : "ctr.cap.delayIntro")
        case .hangarFull(let n): loc("hez.hangarFull", num(n))
        case .hangarOutside(let n): loc("hez.hangarOutside", num(n))
        case let .nightCalledOff(r, show, refund): loc(show ? "hez.nightOff.show" : "hez.nightOff.glow", r.title, money(refund, in: r))
        case let .holdingRescued(r, cost, added): loc("hez.holdingRescued", r.title, eurH(cost), money(added, in: r))
        case let .regionClosed(r, fresh, fee):
            fresh ? loc("hez.regionClosed.fresh", r.title, money(Rules.seizeBelow, in: r)) : loc("hez.regionClosed", r.title, eurH(fee))
        case .capReentered: loc("hez.capReentered")
        case .festivalHosted(let r): loc("hez.festivalHosted", r.title)
        case let .foundationProject(r, i): loc("hez.foundationProject", projectName(r, i))
        }
    }
}

/// v140: the name of a region's Hot Air Foundation project; each region's list of five goes round.
func projectName(_ r: RegionID, _ i: Int) -> String { loc("fdn.\(r.rawValue).\(i % FoundationProject.perRegion)") }

extension Review {
    func text(company: String, designs: [Design] = []) -> String {
        // Reviews live with their region; lines that name a place have their own version outside Cappadocia.
        let key = "review.\(kind.rawValue).\(variant)", local = key + "." + currentRegion.rawValue
        let localText = currentRegion == .cap ? local : loc(local)
        var t = localText != local ? localText : loc(key)
        var values = args
        values["c"] = company
        if let d = values["d"], let id = Int(d) { values["d"] = designs.first { $0.id == id }?.title ?? "" }
        if let s = values["s"], let sponsor = Sponsor(rawValue: s) { values["s"] = sponsor.title }
        if let p = values["p"], let n = Int(p) { values["p"] = eur(n) }
        for (k, v) in values { t = t.replacingOccurrences(of: "{\(k)}", with: v) }
        return t
    }
    var place: String { loc("country.\(country)") }
}

extension DayEvent {
    var text: String {
        switch self {
        case let .cancelled(b, pax, comp): loc("event.cancelled", bname(b), num(pax), eur(comp))
        case let .missionDone(m, reward): loc("event.missionDone", m.title, eur(reward))
        case let .missionFailed(m): loc("event.missionFailed", m.title)
        case let .perfectLanding(b, tips): loc("event.perfectLanding", bname(b), eur(tips))
        case let .goodLanding(b): loc("event.goodLanding", bname(b))
        case let .farLanding(b, m): loc("event.farLanding", bname(b), num(m))
        case let .accident(b, pilot, severe, days, repair, comp, cover):
            loc(severe ? "event.accident.severe" : "event.accident.light", bname(b), pilot.title, num(days), eur(repair), eur(comp))
                + " " + loc("cover.\(cover.key)")
        case let .redCaught(s): loc("event.redCaught", num(s), eur(Rules.redFine))
        case .redBan: loc("event.redBan")
        case .redUnseen: loc("event.redUnseen")
        case let .pilotPromoted(name, level, wage): loc("event.pilotPromoted", name, level.title, eur(wage))
        case let .envelopeWorn(b): loc("event.envelopeWorn", bname(b))
        case .licenseExpiring: loc("event.licenseExpiring")
        case .showTonight(let n): loc("event.showTonight", num(n))
        case .showDropped(let r): loc("event.showDropped", eur(r))
        case .showCancelled(let r): loc("event.showCancelled", eur(r))
        case .showSeized(let r): loc("event.showSeized", eur(r))
        case .rookieRepair: loc("event.rookieRepair")
        case .onlyBalloonRepair(let d): loc("event.onlyBalloonRepair", num(d))
        case let .factoryReady(b, z): loc("event.factoryReady", bname(b), z.title)
        case let .factoryDelivered(r, z, p): loc("event.factoryDelivered", r, z.title, eur(p))
        case let .factoryKept(r, p): loc("event.factoryKept", r, eur(p))
        case let .factoryOrderAsk(r, z): loc("event.factoryOrderAsk", r, z.title)
        case .licenseRenewedByFlight: loc("event.licenseRenewedByFlight")
        case let .founderAbsent(days): loc("event.founderAbsent", num(days))
        case let .antitrustFine(share, fine): loc("event.antitrustFine", num(share), eur(fine))
        case let .seized(b, v): loc("event.seized", bname(b), eur(v))
        case .flagshipGrace(let d): loc("event.flagshipGrace", num(d), eur(Rules.seizeBelow))
        case .ruinPending(let r): loc("event.ruinPending", r.title)
        case let .hotelLeft(h): loc("event.hotelLeft", h.title)
        case let .chapterDone(id, reward): loc("event.chapterDone", loc("chapter.\(id)"), loc("chapter.\(id).award"), eur(reward))
        case let .baron(r): loc("event.baron", loc("chapter.\(r.chapters.last!.id)"))
        case let .moment(k, tips): loc("event.moment.\(k.rawValue)", eur(tips))
        case .fogFlown: loc("event.fogFlown")
        case let .farmLanding(a, fine): loc("event.farmLanding.\(a.rawValue)", eur(fine))
        case .mudLanding: loc("event.mudLanding")
        case let .herdLanding(k, fine): loc("event.herdLanding.\(k.rawValue)", eur(fine))
        case .riverLanding: loc("event.riverLanding")
        case .airspaceFine(let fine): loc("event.airspaceFine", eur(fine))
        case let .eveningAscent(n, pax, income): loc("event.eveningAscent", num(n), num(pax), eur(income))
        case .nightGlowTonight(let n): loc("event.nightGlowTonight", num(n))
        case let .contractFog(co, n, v): loc("event.contractFog", co, num(n), eur(v))
        case let .contractRed(co): loc("event.contractRed", co)
        case let .contractFlown(co, dayN, len, n, price, total):
            len > 1 ? loc("event.contractFlownDay", co, num(dayN), num(len), num(n), eur(price), eur(total))
                : loc("event.contractFlown", co, num(n), eur(price), eur(total))
        case let .contractShort(short, per, total): loc("event.contractShort", num(short), eur(per), eur(total))
        case let .contractWeather(co): loc("event.contractWeather", co)
        case let .contractProgress(w, ok, need): loc("event.contractProgress", w.title, num(ok), num(need))
        case let .contractTrustDown(w, short): loc("event.contractTrustDown", w.title, num(short))
        case let .contractDelayWarning(w): loc("ctr.delay.warnEvent", w.title, ctrText(w, "warn"))
        case let .contractDelayNoShow(w, seats, amount): loc("ctr.delay.noShowEvent", w.company, num(seats), eur(amount))
        case let .rivalFlewGroup(r, co, n, len, grow):
            (len > 1 ? loc("event.rivalFlewGroupDays", r, co, num(n), num(len)) : loc("event.rivalFlewGroup", r, co, num(n)))
                + (grow > 0 ? " " + loc("event.rivalGrewWithGroup", num(grow)) : "")
        case let .rivalFleetSold(r): loc("event.rivalFleetSold", r)
        case let .rivalShrank(r): loc("event.rivalShrank", r)
        case let .newEntrant(r): loc("event.newEntrant", r, currentRegion.title)
        case let .rivalAccidents(r, n): loc("event.rivalAccidents", r, num(n))
        case let .rivalRedFined(r): loc("event.rivalRedFined", r, eur(Rules.redFine))
        case let .rivalRedSneaked(r): loc("event.rivalRedSneaked", r)
        case let .poachAttempt(r, p): loc("event.poachAttempt", r, p)
        case let .rivalHotelDeal(r, h): loc("event.rivalHotelDeal", r, h.title)
        case let .rivalStoleHotel(r, h): loc("event.rivalStoleHotel", r, h.title)
        case let .rivalCampaign(r): loc("event.rivalCampaign", r)
        case let .rivalPrice(r, from, to): loc("event.rivalPrice", r, eur(from), eur(to))
        case let .rivalNewBalloon(r): loc("event.rivalNewBalloon", r)
        case let .rivalBankrupt(r, n, price): loc("event.rivalBankrupt", r, num(n), eur(price))
        case let .rivalForSale(r, price): loc("event.rivalForSale", r, eur(price))
        case let .rivalsMerged(a, b, name, n): loc("event.rivalsMerged", a, b, name, num(n))
        }
    }
}

extension DayEvent.Pilot {
    var title: String {
        switch self {
        case .you: loc("pilot.you")
        case .named(let n): n
        case .unknown: loc("pilot.unknown")
        }
    }
}

extension DayEvent.Cover {
    var key: String {
        switch self {
        case .all: "all"
        case .hullOnly: "hullOnly"
        case .paxOnly: "paxOnly"
        case .none: "none"
        }
    }
}
