package helpers

import (
	"strings"
	"unicode"
)

// NormalizeText converts text to lowercase and removes extra spaces
func NormalizeText(text string) string {
	text = strings.ToLower(text)
	text = strings.TrimSpace(text)
	return text
}

// TokenizeWords splits text into words and removes punctuation
func TokenizeWords(text string) []string {
	normalized := NormalizeText(text)
	words := strings.FieldsFunc(normalized, func(r rune) bool {
		return !unicode.IsLetter(r) && !unicode.IsNumber(r) && !unicode.IsSpace(r)
	})
	return words
}

// LevenshteinDistance calculates the minimum edits needed between two strings
func LevenshteinDistance(a, b string) int {
	a = NormalizeText(a)
	b = NormalizeText(b)

	lenA, lenB := len(a), len(b)
	if lenA == 0 {
		return lenB
	}
	if lenB == 0 {
		return lenA
	}

	d := make([][]int, lenA+1)
	for i := range d {
		d[i] = make([]int, lenB+1)
	}

	for i := 0; i <= lenA; i++ {
		d[i][0] = i
	}
	for j := 0; j <= lenB; j++ {
		d[0][j] = j
	}

	for i := 1; i <= lenA; i++ {
		for j := 1; j <= lenB; j++ {
			cost := 0
			if a[i-1] != b[j-1] {
				cost = 1
			}
			d[i][j] = min(
				d[i-1][j]+1,
				min(d[i][j-1]+1, d[i-1][j-1]+cost),
			)
		}
	}

	return d[lenA][lenB]
}

// SimilarityScore returns a score between 0 and 1 based on Levenshtein distance
func SimilarityScore(answer, correctAnswer string) float64 {
	distance := LevenshteinDistance(answer, correctAnswer)
	maxLen := maxInt(len(NormalizeText(answer)), len(NormalizeText(correctAnswer)))

	if maxLen == 0 {
		return 1.0
	}

	similarity := 1.0 - (float64(distance) / float64(maxLen))
	if similarity < 0 {
		similarity = 0
	}
	return similarity
}

// WordOverlapSimilarity calculates similarity based on word overlap
func WordOverlapSimilarity(answer, correctAnswer string) float64 {
	answerWords := TokenizeWords(answer)
	correctWords := TokenizeWords(correctAnswer)

	if len(correctWords) == 0 {
		if len(answerWords) == 0 {
			return 1.0
		}
		return 0.0
	}

	matchCount := 0
	for _, word := range answerWords {
		for _, correctWord := range correctWords {
			if word == correctWord {
				matchCount++
				break
			}
		}
	}

	return float64(matchCount) / float64(len(correctWords))
}

// CalculateSemanticSimilarity combines multiple similarity metrics
// Returns a score between 0 and 1 where 1.0 is exact match
func CalculateSemanticSimilarity(userAnswer, correctAnswer string) float64 {
	// Exact match (case-insensitive)
	if strings.EqualFold(strings.TrimSpace(userAnswer), strings.TrimSpace(correctAnswer)) {
		return 1.0
	}

	// Levenshtein similarity
	levenshteinSim := SimilarityScore(userAnswer, correctAnswer)

	// Word overlap similarity
	wordOverlapSim := WordOverlapSimilarity(userAnswer, correctAnswer)

	// Combined score: weight Levenshtein 60% and WordOverlap 40%
	combinedScore := (levenshteinSim * 0.6) + (wordOverlapSim * 0.4)

	return combinedScore
}

// ScoreAnswer returns 0-100 score based on answer correctness
// Threshold: >= 0.75 (75%) similarity = 100 points, otherwise proportional
func ScoreAnswer(userAnswer, correctAnswer string, maxScore float64) float64 {
	similarity := CalculateSemanticSimilarity(userAnswer, correctAnswer)

	// Threshold for full marks
	const threshold = 0.75

	if similarity >= threshold {
		return maxScore
	}

	// Partial score proportional to similarity
	return (similarity / threshold) * maxScore
}

func min(a, b int) int {
	if a < b {
		return a
	}
	return b
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}
