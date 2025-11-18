package routes

import (
	"backend/controllers"

	"github.com/gin-gonic/gin"
)

func SetupRoutes(r *gin.Engine) {
	story := r.Group("/story")
	{
		story.POST("/upload", controllers.UploadCeritaWayang)
		story.GET("/", controllers.GetStories)
	}

	quiz := r.Group("/quiz")
	{
		quiz.GET("/start/:storyID", controllers.StartQuiz)
		quiz.POST("/generate/:story_id", controllers.GenerateQuestions)
		quiz.POST("/answer", controllers.SubmitAnswer)
	}

}
