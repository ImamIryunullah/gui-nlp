package models

import "time"

type JawabanUser struct {
	ID          uint `gorm:"primaryKey"`
	QuizID      uint
	QuestionID  uint
	UserAnswer  string
	Score       float64
	MaxScore    float64
	IsCorrect   bool
	Similarity  float64
	CreatedAt   time.Time
	UpdatedAt   time.Time
}
