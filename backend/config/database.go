package config

import (
	"backend/models"
	"fmt"
	"log"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDatabase() {
	dsn := "root:password@tcp(127.0.0.1:3306)/wayang_db?charset=utf8mb4&parseTime=True&loc=Local"
	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("❌ Failed DB:", err)
	}

	db.AutoMigrate(
		&models.CeritaWayang{},
		&models.Pertanyaan{},
		&models.Jawaban{},
		&models.SesiQuiz{},
		&models.JawabanUser{},
		&models.Leaderboard{},
	)

	fmt.Println("Database Connected & Migrated")
	DB = db
}
