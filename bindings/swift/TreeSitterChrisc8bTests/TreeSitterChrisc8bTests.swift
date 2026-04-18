import XCTest
import SwiftTreeSitter
import TreeSitterChrisc8b

final class TreeSitterChrisc8bTests: XCTestCase {
    func testCanLoadGrammar() throws {
        let parser = Parser()
        let language = Language(language: tree_sitter_chrisc8b())
        XCTAssertNoThrow(try parser.setLanguage(language),
                         "Error loading CHRISC8B grammar")
    }
}
