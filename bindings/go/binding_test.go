package tree_sitter_chrisc8b_test

import (
	"testing"

	tree_sitter "github.com/tree-sitter/go-tree-sitter"
	tree_sitter_chrisc8b "github.com/tree-sitter/tree-sitter-chrisc8b/bindings/go"
)

func TestCanLoadGrammar(t *testing.T) {
	language := tree_sitter.NewLanguage(tree_sitter_chrisc8b.Language())
	if language == nil {
		t.Errorf("Error loading CHRISC8B grammar")
	}
}
