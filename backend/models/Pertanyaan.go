// models/pertanyaan.go
package models

import "time"

type Pertanyaan struct {
	ID        uint      `gorm:"primaryKey"`
	StoryID   uint      `json:"story_id"`
	Type      string    `json:"type"` // "multiple_choice" | "short_answer"
	Question  string    `json:"question"`
	Options   string    `json:"options"` // SIMPAN JSON STRING   → ["A","B","C"]
	Answer    string    `json:"answer"`  // SIMPAN kunci jawaban
	CreatedAt time.Time `json:"created_at"`
}
