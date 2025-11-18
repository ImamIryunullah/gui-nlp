package models

import "time"

type Pertanyaan struct {
	ID        uint `gorm:"primaryKey"`
	StoryID   uint
	Type      string // "multiple" | "short"
	Question  string
	CreatedAt time.Time
}
