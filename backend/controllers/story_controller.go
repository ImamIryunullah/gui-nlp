package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"

	"github.com/gin-gonic/gin"
)

func UploadCeritaWayang(c *gin.Context) {
	var input models.CeritaWayang

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	config.DB.Create(&input)
	c.JSON(http.StatusOK, gin.H{"message": "Cerita wayang uploaded", "data": input})
}

func GetStories(c *gin.Context) {
	var stories []models.CeritaWayang
	config.DB.Find(&stories)
	c.JSON(http.StatusOK, gin.H{"data": stories})
}
