// swift-tools-version:5.3

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterChrisc8b",
    products: [
        .library(name: "TreeSitterChrisc8b", targets: ["TreeSitterChrisc8b"]),
    ],
    dependencies: [
        .package(name: "SwiftTreeSitter", url: "https://github.com/tree-sitter/swift-tree-sitter", from: "0.9.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterChrisc8b",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterChrisc8bTests",
            dependencies: [
                "SwiftTreeSitter",
                "TreeSitterChrisc8b",
            ],
            path: "bindings/swift/TreeSitterChrisc8bTests"
        )
    ],
    cLanguageStandard: .c11
)
