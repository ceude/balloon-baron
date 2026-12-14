import XCTest
@testable import BalloonBaronCore

/// v144.1: a save code doesn't hand its maker's purchases to whoever loads it.
final class KeepPurchasesTests: XCTestCase {
    func testStrangerLosesPurchases() {
        var g = Game(company: "A", colors: Rules.palettes[0], seed: 3)
        g.grantStoreItem(.supporter)
        g.grantStoreItem(.lanterns)
        XCTAssertTrue(g.state.owned(.worldTour) && g.state.owned(.gold) && g.state.owned(.pigeons))
        g.keepPurchases([])
        XCTAssertFalse(g.state.owned(.worldTour))
        XCTAssertFalse(g.state.owned(.gold))
        XCTAssertFalse(g.state.owned(.pigeons))
        XCTAssertFalse(g.state.owned(.founder))
        XCTAssertTrue(g.state.owned(.lanterns))
    }

    func testOwnerKeepsPurchases() {
        var g = Game(company: "A", colors: Rules.palettes[0], seed: 3)
        g.grantStoreItem(.supporter)
        g.keepPurchases([.supporter])
        XCTAssertTrue(g.state.owned(.worldTour) && g.state.owned(.gold) && g.state.owned(.pigeons) && g.state.owned(.founder))
        var h = Game(company: "B", colors: Rules.palettes[0], seed: 4)
        h.grantStoreItem(.decorPack)
        h.grantStoreItem(.gold)
        h.grantStoreItem(.worldTour)
        h.keepPurchases([.decorPack])
        XCTAssertTrue(h.state.owned(.pigeons))
        XCTAssertFalse(h.state.owned(.gold))
        XCTAssertFalse(h.state.owned(.worldTour))
    }
}
