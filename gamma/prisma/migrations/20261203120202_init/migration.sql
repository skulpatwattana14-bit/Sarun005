-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MODERATE', 'HIGH');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('FEMALE', 'MALE');

-- CreateEnum
CREATE TYPE "Smoke" AS ENUM ('NOSMOKE', 'SMOKE');

-- CreateEnum
CREATE TYPE "Alcohol" AS ENUM ('NOALCOHOL', 'ALCOHOL');

-- CreateTable
CREATE TABLE "Assessment" (
    "id" TEXT NOT NULL,
    "gender" "Gender" NOT NULL,
    "age" INTEGER NOT NULL,
    "bmi" DOUBLE PRECISION NOT NULL,
    "sbp" DOUBLE PRECISION NOT NULL,
    "dbp" DOUBLE PRECISION NOT NULL,
    "fbs" DOUBLE PRECISION NOT NULL,
    "cholesterol" DOUBLE PRECISION NOT NULL,
    "triglycerides" DOUBLE PRECISION NOT NULL,
    "hdl" DOUBLE PRECISION NOT NULL,
    "ldl" DOUBLE PRECISION NOT NULL,
    "smoking" "Smoke" NOT NULL,
    "alcohol" "Alcohol" NOT NULL,
    "zScore" DOUBLE PRECISION NOT NULL,
    "probability" DOUBLE PRECISION NOT NULL,
    "riskLevel" "RiskLevel" NOT NULL,
    "modelVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Assessment_pkey" PRIMARY KEY ("id")
);
