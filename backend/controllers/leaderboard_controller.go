package controllers

import (
	"backend/config"
	_ "backend/docs"
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type LeaderboardEntry struct {
	Rank                  int     `json:"rank"`
	UserID                string  `json:"user_id"`
	TotalQuizzesCompleted int     `json:"total_quizzzes_completed"`
	TotalScore            float64 `json:"total_score"`
	AverageScore          float64 `json:"average_score"`
	HighestScore          float64 `json:"highest_score"`
}

// GetLeaderboard godoc
// @Summary Retrieve leaderboard
// @Description Get leaderboard with optional limit
// @Tags Leaderboard
// @Accept json
// @Produce json
// @Param limit query int false "Limit the number of results (default: 10)"
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]string
// @Router /api/leaderboard [get]
func GetLeaderboard(c *gin.Context) {
	limitStr := c.DefaultQuery("limit", "10")
	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit < 1 {
		limit = 10
	}
	if limit > 100 {
		limit = 100
	}

	var leaderboards []models.Leaderboard
	if err := config.DB.
		Order("average_score DESC, total_score DESC").
		Limit(limit).
		Find(&leaderboards).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve leaderboard"})
		return
	}

	entries := make([]LeaderboardEntry, 0)
	for i, lb := range leaderboards {
		entries = append(entries, LeaderboardEntry{
			Rank:                  i + 1,
			UserID:                lb.UserID,
			TotalQuizzesCompleted: lb.TotalQuizzesCompleted,
			TotalScore:            lb.TotalScore,
			AverageScore:          lb.AverageScore,
			HighestScore:          lb.HighestScore,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Leaderboard retrieved successfully",
		"count":   len(entries),
		"data":    entries,
	})
}

type UserQuizHistoryEntry struct {
	QuizID       uint    `json:"quiz_id"`
	StoryID      uint    `json:"story_id"`
	TotalScore   float64 `json:"total_score"`
	MaxScore     float64 `json:"max_score"`
	PercentScore float64 `json:"percent_score"`
	CreatedAt    string  `json:"created_at"`
}

// GetUserRanking godoc
// @Summary Get user ranking
// @Description Retrieve ranking data for a specific user
// @Tags Leaderboard
// @Produce json
// @Param user_id path string true "User ID"
// @Success 200 {object} map[string]interface{}
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/leaderboard/{user_id} [get]
func GetUserRanking(c *gin.Context) {
	userID := c.Param("user_id")

	var leaderboard models.Leaderboard
	if err := config.DB.Where("user_id = ?", userID).First(&leaderboard).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found in leaderboard"})
		return
	}

	var rank int64
	if err := config.DB.
		Model(&models.Leaderboard{}).
		Where("average_score > ?", leaderboard.AverageScore).
		Count(&rank).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to calculate rank"})
		return
	}

	userEntry := LeaderboardEntry{
		Rank:                  int(rank) + 1,
		UserID:                leaderboard.UserID,
		TotalQuizzesCompleted: leaderboard.TotalQuizzesCompleted,
		TotalScore:            leaderboard.TotalScore,
		AverageScore:          leaderboard.AverageScore,
		HighestScore:          leaderboard.HighestScore,
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "User ranking retrieved successfully",
		"data":    userEntry,
	})
}

// GetUserQuizHistory godoc
// @Summary Get user quiz history
// @Description Retrieve latest quiz history of a user
// @Tags Quiz
// @Param user_id path string true "User ID"
// @Param limit query int false "Limit the number of records (default: 20)"
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 500 {object} map[string]string
// @Router /api/quiz/history/{user_id} [get]
func GetUserQuizHistory(c *gin.Context) {
	userID := c.Param("user_id")
	limitStr := c.DefaultQuery("limit", "20")
	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit < 1 {
		limit = 20
	}

	var quizSessions []models.SesiQuiz
	if err := config.DB.
		Where("user_id = ?", userID).
		Order("created_at DESC").
		Limit(limit).
		Find(&quizSessions).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve quiz history"})
		return
	}

	entries := make([]UserQuizHistoryEntry, 0)
	for _, session := range quizSessions {
		entries = append(entries, UserQuizHistoryEntry{
			QuizID:       session.ID,
			StoryID:      session.StoryID,
			TotalScore:   session.TotalScore,
			MaxScore:     session.MaxScore,
			PercentScore: session.PercentScore,
			CreatedAt:    session.CreatedAt.String(),
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "User quiz history retrieved successfully",
		"count":   len(entries),
		"data":    entries,
	})
}

type QuizDetailEntry struct {
	QuestionID    uint    `json:"question_id"`
	Question      string  `json:"question"`
	Type          string  `json:"type"`
	UserAnswer    string  `json:"user_answer"`
	CorrectAnswer string  `json:"correct_answer"`
	Score         float64 `json:"score"`
	MaxScore      float64 `json:"max_score"`
	IsCorrect     bool    `json:"is_correct"`
	Similarity    float64 `json:"similarity"`
}

// GetQuizDetails godoc
// @Summary Get quiz details
// @Description Get detailed user answer history of a quiz
// @Tags Quiz
// @Param quiz_id path int true "Quiz ID"
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]string
// @Failure 404 {object} map[string]string
// @Failure 500 {object} map[string]string
// @Router /api/quiz/details/{quiz_id} [get]
func GetQuizDetails(c *gin.Context) {
	quizIDStr := c.Param("quiz_id")
	quizID, err := strconv.ParseUint(quizIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid quiz_id"})
		return
	}

	var quizSession models.SesiQuiz
	if err := config.DB.First(&quizSession, uint(quizID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Quiz not found"})
		return
	}

	var answers []models.JawabanUser
	if err := config.DB.Where("quiz_id = ?", uint(quizID)).Find(&answers).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve quiz details"})
		return
	}

	details := make([]QuizDetailEntry, 0)
	for _, answer := range answers {
		var question models.Pertanyaan
		if err := config.DB.First(&question, answer.QuestionID).Error; err != nil {
			continue
		}

		details = append(details, QuizDetailEntry{
			QuestionID:    answer.QuestionID,
			Question:      question.Question,
			Type:          question.Type,
			UserAnswer:    answer.UserAnswer,
			CorrectAnswer: question.Answer,
			Score:         answer.Score,
			MaxScore:      answer.MaxScore,
			IsCorrect:     answer.IsCorrect,
			Similarity:    answer.Similarity,
		})
	}

	c.JSON(http.StatusOK, gin.H{
		"message":       "Quiz details retrieved successfully",
		"quiz_id":       uint(quizID),
		"user_id":       quizSession.UserID,
		"total_score":   quizSession.TotalScore,
		"max_score":     quizSession.MaxScore,
		"percent_score": quizSession.PercentScore,
		"created_at":    quizSession.CreatedAt.String(),
		"answers":       details,
	})
}
