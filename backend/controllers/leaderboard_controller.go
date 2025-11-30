package controllers

import (
	"backend/config"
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

// GetLeaderboard returns top users by average score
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

type UserQuizHistoryEntry struct {
	QuizID       uint    `json:"quiz_id"`
	StoryID      uint    `json:"story_id"`
	TotalScore   float64 `json:"total_score"`
	MaxScore     float64 `json:"max_score"`
	PercentScore float64 `json:"percent_score"`
	CreatedAt    string  `json:"created_at"`
}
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
