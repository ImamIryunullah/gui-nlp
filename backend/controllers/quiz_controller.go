package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"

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
