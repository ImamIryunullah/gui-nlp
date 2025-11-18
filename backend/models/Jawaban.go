package models

type Jawaban struct {
	ID         uint `gorm:"primaryKey"`
	QuestionID uint
	Option     string
	IsCorrect  bool
}
