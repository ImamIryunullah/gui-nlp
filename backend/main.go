package main

import (
	"backend/config"
	"backend/routes"

	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	_ "backend/docs" // <-- HARUS SESUAI go.mod
)

// @title API Documentation Wayang Quiz
// @version 1.0
// @description Swagger for Wayang Quiz App.
// @host localhost:8080
// @BasePath /api
func main() {
	config.ConnectDatabase()

	r := gin.Default()
	routes.SetupRoutes(r)

	// Swagger endpoint
	r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))

	r.Run(":8080") // localhost:8080
}
