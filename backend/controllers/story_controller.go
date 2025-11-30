package controllers

import (
	"backend/config"
	"backend/models"
	"net/http"

	_ "backend/docs"

	"github.com/gin-gonic/gin"
)

// UploadCeritaWayang godoc
// @Summary Upload cerita wayang baru
// @Description Menerima JSON cerita wayang dan menyimpan ke database
// @Tags CeritaWayang
// @Accept json
// @Produce json
// @Param data body models.CeritaWayang true "Data cerita wayang"
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]string
// @Router /story/upload [post]
func UploadCeritaWayang(c *gin.Context) {
	var input models.CeritaWayang

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	config.DB.Create(&input)
	c.JSON(http.StatusOK, gin.H{"message": "Cerita wayang uploaded", "data": input})
}

// GetCeritaWayang godoc
// @Summary Mengambil semua cerita wayang
// @Description Menerima JSON cerita wayang dan menyimpan ke database
// @Tags CeritaWayang
// @Accept json
// @Produce json
// @Param data body models.CeritaWayang true "Data cerita wayang"
// @Success 200 {object} map[string]interface{}
// @Failure 400 {object} map[string]string
// @Router /story [get]
func GetStories(c *gin.Context) {
	var stories []models.CeritaWayang
	config.DB.Find(&stories)
	c.JSON(http.StatusOK, gin.H{"data": stories})
}
