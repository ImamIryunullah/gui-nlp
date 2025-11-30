package models

import "time"

type SesiQuiz struct {
	ID           uint `gorm:"primaryKey"`
	UserID       string
	StoryID      uint
	TotalScore   float64
	MaxScore     float64
	PercentScore float64
	CreatedAt    time.Time
	UpdatedAt    time.Time
}
