package models

import "time"

type Leaderboard struct {
	ID                    uint `gorm:"primaryKey"`
	UserID                string
	TotalQuizzesCompleted int
	TotalScore            float64
	AverageScore          float64
	HighestScore          float64
	LastPlayedAt          time.Time
	CreatedAt             time.Time
	UpdatedAt             time.Time
}
