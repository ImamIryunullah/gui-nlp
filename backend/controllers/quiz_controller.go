package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
)

type StartQuizRequest struct {
	UserID string `json:"user_id"`
}

type StartQuizResponse struct {
	QuizID    uint                `json:"quiz_id"`
	StoryID   uint                `json:"story_id"`
	UserID    string              `json:"user_id"`
	Questions []models.Pertanyaan `json:"questions"`
}

func StartQuiz(c *gin.Context) {
	storyID := c.Param("storyID")
	var req StartQuizRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "Invalid request",
			"details": err.Error(),
		})
		return
	}

	var questions []models.Pertanyaan
	config.DB.Where("story_id = ?", storyID).Find(&questions)

	quizSession := models.SesiQuiz{
		UserID:  req.UserID,
		StoryID: parseUint(storyID),
	}
	config.DB.Create(&quizSession)

	response := StartQuizResponse{
		QuizID:    quizSession.ID,
		StoryID:   quizSession.StoryID,
		UserID:    quizSession.UserID,
		Questions: questions,
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Quiz started",
		"data":    response,
	})
}

func parseUint(s string) uint {
	if id, err := strconv.ParseUint(s, 10, 32); err == nil {
		return uint(id)
	}
	return 0
}

type AnswerRequest struct {
	QuestionID uint   `json:"question_id"`
	Answer     string `json:"answer"`
}

func SubmitAnswer(c *gin.Context) {
	var req AnswerRequest

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request",
			"details": err.Error()})
		return
	}

	var question models.Pertanyaan
	if err := config.DB.First(&question, req.QuestionID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Question not found"})
		return
	}

	// Cek apakah jawabnnya bnar (sementara tanpa AI dulu)
	isCorrect := strings.EqualFold(question.Answer, req.Answer)

	c.JSON(http.StatusOK, gin.H{
		"correct": isCorrect,
		"message": "Answer submitted",
	})
}
