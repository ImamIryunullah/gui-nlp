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
		quiz.POST("/answer/score", controllers.SubmitAnswerWithScoring)
		quiz.POST("/history/:quiz_id", controllers.SaveQuizHistory)
	}

	leaderboard := r.Group("/leaderboard")
	{
		leaderboard.GET("/", controllers.GetLeaderboard)
		leaderboard.GET("/user/:user_id", controllers.GetUserRanking)
		leaderboard.GET("/history/:user_id", controllers.GetUserQuizHistory)
		leaderboard.GET("/quiz/:quiz_id", controllers.GetQuizDetails)
	}

}
