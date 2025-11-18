package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GenerateQuestions(c *gin.Context) {
	// Ambil story_id
	storyID, err := strconv.Atoi(c.Param("story_id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid story_id"})
		return
	}

	// Ambil cerita dari DB
	var story models.CeritaWayang
	if err := config.DB.First(&story, storyID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Story not found"})
		return
	}

	// (Dummy) – ini nanti diganti pakai Model NLP dari Role B
	questions := []models.Pertanyaan{
		{
			StoryID:  story.ID,
			Type:     "multiple_choice",
			Question: "Siapa tokoh utama dalam cerita ini?",
			Options:  `["Arjuna", "Bima", "Nakula", "Sadewa"]`,
			Answer:   "Arjuna",
		},
		{
			StoryID:  story.ID,
			Type:     "short_answer",
			Question: "Apa tujuan Arjuna berangkat ke medan perang?",
			Answer:   "Untuk membela kebenaran",
		},
	}

	config.DB.Create(&questions)

	c.JSON(http.StatusOK, gin.H{
		"message":   "Generated dummy questions (waiting AI)",
		"story_id":  story.ID,
		"questions": questions,
	})
}
