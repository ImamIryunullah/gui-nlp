package models

type JawabanUser struct {
	ID          uint `gorm:"primaryKey"`
	QuizID      uint
	QuestionID  uint
	UserAnswer  string
	Score       float64
}
