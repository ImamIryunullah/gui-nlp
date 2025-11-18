package models

import "time"

type SesiQuiz struct {
	ID        uint `gorm:"primaryKey"`
	UserID    string
	StoryID   uint
	Score     float64
	CreatedAt time.Time
}
