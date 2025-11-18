package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

func StartQuiz(c *gin.Context) {
	storyID := c.Param("storyID")

	var questions []models.Pertanyaan
	config.DB.Where("story_id = ?", storyID).Find(&questions)

	c.JSON(http.StatusOK, gin.H{
		"message": "Quiz started",
		"data":    questions,
	})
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
