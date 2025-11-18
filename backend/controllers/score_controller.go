package controllers

import (
	"backend/config"
	"backend/helpers"
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type SubmitAnswerRequest struct {
	UserID     string `json:"user_id"`
	QuizID     uint   `json:"quiz_id"`
	QuestionID uint   `json:"question_id"`
	Answer     string `json:"answer"`
}

type AnswerResponse struct {
	QuestionID  uint    `json:"question_id"`
	UserAnswer  string  `json:"user_answer"`
	CorrectAnswer string `json:"correct_answer"`
	IsCorrect   bool    `json:"is_correct"`
	Score       float64 `json:"score"`
	MaxScore    float64 `json:"max_score"`
	Similarity  float64 `json:"similarity"`
}

func SubmitAnswerWithScoring(c *gin.Context) {
	var req SubmitAnswerRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request",
			"details": err.Error(),
		})
		return
	}

	var question models.Pertanyaan
	if err := config.DB.First(&question, req.QuestionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Question not found"})
		return
	}

	const maxScore float64 = 100.0
	var score float64
	var isCorrect bool
	var similarity float64

	if question.Type == "multiple_choice" {

		isCorrect = req.Answer == question.Answer
		if isCorrect {
			score = maxScore
		} else {
			score = 0
		}
		similarity = 0.0
	} else if question.Type == "short_answer" {

		similarity = helpers.CalculateSemanticSimilarity(req.Answer, question.Answer)
		score = helpers.ScoreAnswer(req.Answer, question.Answer, maxScore)
		isCorrect = similarity >= 0.75 
	} else {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Unknown question type"})
		return
	}

	userAnswer := models.JawabanUser{
		QuizID:     req.QuizID,
		QuestionID: req.QuestionID,
		UserAnswer: req.Answer,
		Score:      score,
		MaxScore:   maxScore,
		IsCorrect:  isCorrect,
		Similarity: similarity,
	}

	if err := config.DB.Create(&userAnswer).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": "Failed to save answer",
		})
		return
	}

	response := AnswerResponse{
		QuestionID:    req.QuestionID,
		UserAnswer:    req.Answer,
		CorrectAnswer: question.Answer,
		IsCorrect:     isCorrect,
		Score:         score,
		MaxScore:      maxScore,
		Similarity:    similarity,
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Answer submitted successfully",
		"data":    response,
	})
}

type SaveQuizRequest struct {
	UserID  string `json:"user_id"`
	StoryID uint   `json:"story_id"`
}

type QuizHistoryResponse struct {
	QuizID       uint    `json:"quiz_id"`
	UserID       string  `json:"user_id"`
	StoryID      uint    `json:"story_id"`
	TotalScore   float64 `json:"total_score"`
	MaxScore     float64 `json:"max_score"`
	PercentScore float64 `json:"percent_score"`
	CreatedAt    string  `json:"created_at"`
}

func SaveQuizHistory(c *gin.Context) {
	quizIDStr := c.Param("quiz_id")
	quizID, err := strconv.ParseUint(quizIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid quiz_id"})
		return
	}

	var req SaveQuizRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid request",
			"details": err.Error(),
		})
		return
	}

	var answers []models.JawabanUser
	if err := config.DB.Where("quiz_id = ?", uint(quizID)).Find(&answers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve answers"})
		return
	}

	var totalScore, maxScore float64
	for _, answer := range answers {
		totalScore += answer.Score
		maxScore += answer.MaxScore
	}

	percentScore := 0.0
	if maxScore > 0 {
		percentScore = (totalScore / maxScore) * 100
	}

	quizSession := models.SesiQuiz{
		ID:           uint(quizID),
		UserID:       req.UserID,
		StoryID:      req.StoryID,
		TotalScore:   totalScore,
		MaxScore:     maxScore,
		PercentScore: percentScore,
	}

	if err := config.DB.Model(&quizSession).Updates(quizSession).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save quiz history"})
		return
	}

	var leaderboard models.Leaderboard
	if err := config.DB.Where("user_id = ?", req.UserID).First(&leaderboard).Error; err != nil {
		leaderboard = models.Leaderboard{
			UserID:                 req.UserID,
			TotalQuizzesCompleted: 1,
			TotalScore:            totalScore,
			AverageScore:          percentScore,
			HighestScore:          percentScore,
		}
		config.DB.Create(&leaderboard)
	} else {

		leaderboard.TotalQuizzesCompleted++
		leaderboard.TotalScore += totalScore
		leaderboard.AverageScore = (leaderboard.TotalScore / float64(leaderboard.TotalQuizzesCompleted))
		if percentScore > leaderboard.HighestScore {
			leaderboard.HighestScore = percentScore
		}
		leaderboard.LastPlayedAt = quizSession.CreatedAt
		config.DB.Save(&leaderboard)
	}

	response := QuizHistoryResponse{
		QuizID:       uint(quizID),
		UserID:       req.UserID,
		StoryID:      req.StoryID,
		TotalScore:   totalScore,
		MaxScore:     maxScore,
		PercentScore: percentScore,
		CreatedAt:    quizSession.CreatedAt.String(),
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Quiz history saved successfully",
		"data":    response,
	})
}
