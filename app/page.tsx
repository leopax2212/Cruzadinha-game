"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Star, Clock, Trophy, RefreshCw, MessageSquare } from "lucide-react"

// Dados das fases do jogo
const gameData = [
  {
    phase: 1,
    title: "Fundamentos da Comunicação",
    timeLimit: 180, // 3 minutos
    grid: [
      ["", "F", "", "", "", "", "", ""],
      ["D", "E", "B", "A", "T", "E", "", ""],
      ["", "E", "", "", "", "", "", ""],
      ["", "D", "", "", "", "", "", ""],
      ["", "B", "", "", "", "", "", ""],
      ["", "A", "", "", "", "", "", ""],
      ["", "C", "", "", "", "", "", ""],
      ["", "K", "", "", "", "", "", ""],
    ],
    words: [
      {
        word: "DEBATE",
        clue: "Discussão organizada sobre um tema específico",
        startRow: 1,
        startCol: 0,
        direction: "horizontal",
        number: 1,
      },
      {
        word: "FEEDBACK",
        clue: "Processo de retorno de informação",
        startRow: 0,
        startCol: 1,
        direction: "vertical",
        number: 2,
      },
    ],
  },
  {
    phase: 2,
    title: "Canais de Comunicação",
    timeLimit: 240, // 4 minutos
    grid: [
      ["", "", "", "", "", "", "", ""],
      ["", "", "", "", "", "", "", ""],
      ["", "", "R", "", "", "", "", ""],
      ["", "", "E", "", "", "", "", ""],
      ["", "", "U", "", "", "", "", ""],
      ["", "", "N", "", "", "", "", ""],
      ["", "", "I", "", "", "", "", ""],
      ["E", "M", "A", "I", "L", "", "", ""],
      ["", "", "O", "", "", "", "", ""],
    ],
    words: [
      {
        word: "EMAIL",
        clue: "Meio de comunicação eletrônica mais usado no trabalho",
        startRow: 7,
        startCol: 0,
        direction: "horizontal",
        number: 1,
      },
      {
        word: "REUNIAO",
        clue: "Encontro para discussão e tomada de decisões",
        startRow: 2,
        startCol: 2,
        direction: "vertical",
        number: 2,
      },
    ],
  },
  {
    phase: 3,
    title: "Comunicação Eficaz",
    timeLimit: 300, // 5 minutos
    grid: [
      ["", "", "", "", "", "", "", ""],
      ["E", "S", "C", "U", "T", "A", "", ""],
      ["", "", "L", "", "", "", "", ""],
      ["", "", "A", "", "", "", "", ""],
      ["", "", "R", "", "", "", "", ""],
      ["", "", "E", "", "", "", "", ""],
      ["", "", "Z", "", "", "", "", ""],
      ["", "", "A", "", "", "", "", ""],
    ],
    words: [
      {
        word: "ESCUTA",
        clue: "Habilidade fundamental para comunicação eficaz",
        startRow: 1,
        startCol: 0,
        direction: "horizontal",
        number: 1,
      },
      {
        word: "CLAREZA",
        clue: "Qualidade de ser claro e compreensível",
        startRow: 1, // movendo CLAREZA uma linha para baixo para alinhar com a letra C de ESCUTA
        startCol: 2,
        direction: "vertical",
        number: 2,
      },
    ],
  },
]

export default function CrosswordGame() {
  const [currentPhase, setCurrentPhase] = useState(0)
  const [timeLeft, setTimeLeft] = useState(gameData[0].timeLimit)
  const [isGameActive, setIsGameActive] = useState(false)
  const [userGrid, setUserGrid] = useState<string[][]>([])
  const [stars, setStars] = useState<number[]>([0, 0, 0])
  const [gameCompleted, setGameCompleted] = useState(false)
  const [showCongrats, setShowCongrats] = useState(false)

  // Inicializar grid do usuário
  useEffect(() => {
    const emptyGrid = gameData[currentPhase].grid.map((row) => row.map((cell) => (cell === "" ? "" : "")))
    setUserGrid(emptyGrid)
    setTimeLeft(gameData[currentPhase].timeLimit)
    setIsGameActive(false)
  }, [currentPhase])

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isGameActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsGameActive(false)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isGameActive, timeLeft])

  // Calcular estrelas baseado no tempo
  const calculateStars = useCallback((timeUsed: number, timeLimit: number) => {
    const percentage = (timeLimit - timeUsed) / timeLimit
    if (percentage >= 0.7) return 3
    if (percentage >= 0.4) return 2
    return 1
  }, [])

  // Verificar se a palavra está completa
  const checkWord = useCallback(
    (word: any) => {
      const { word: wordText, startRow, startCol, direction } = word

      for (let i = 0; i < wordText.length; i++) {
        const row = direction === "horizontal" ? startRow : startRow + i
        const col = direction === "horizontal" ? startCol + i : startCol

        if (userGrid[row]?.[col]?.toUpperCase() !== wordText[i]) {
          return false
        }
      }
      return true
    },
    [userGrid],
  )

  // Verificar se a fase está completa
  const checkPhaseComplete = useCallback(() => {
    const currentGameData = gameData[currentPhase]
    return currentGameData.words.every((word) => checkWord(word))
  }, [currentPhase, checkWord])

  // Atualizar célula
  const updateCell = (row: number, col: number, value: string) => {
    if (!isGameActive) return

    const newGrid = [...userGrid]
    newGrid[row][col] = value.toUpperCase()
    setUserGrid(newGrid)

    // Verificar se a fase está completa
    setTimeout(() => {
      if (checkPhaseComplete()) {
        setIsGameActive(false)
        const timeUsed = gameData[currentPhase].timeLimit - timeLeft
        const earnedStars = calculateStars(timeUsed, gameData[currentPhase].timeLimit)

        const newStars = [...stars]
        newStars[currentPhase] = earnedStars
        setStars(newStars)

        setShowCongrats(true)

        setTimeout(() => {
          setShowCongrats(false)
          if (currentPhase < gameData.length - 1) {
            setCurrentPhase((prev) => prev + 1)
          } else {
            setGameCompleted(true)
          }
        }, 2000)
      }
    }, 100)
  }

  // Iniciar jogo
  const startGame = () => {
    setIsGameActive(true)
  }

  // Reiniciar fase
  const restartPhase = () => {
    const emptyGrid = gameData[currentPhase].grid.map((row) => row.map((cell) => (cell === "" ? "" : "")))
    setUserGrid(emptyGrid)
    setTimeLeft(gameData[currentPhase].timeLimit)
    setIsGameActive(false)
  }

  // Reiniciar jogo completo
  const restartGame = () => {
    setCurrentPhase(0)
    setStars([0, 0, 0])
    setGameCompleted(false)
    setShowCongrats(false)
    const emptyGrid = gameData[0].grid.map((row) => row.map((cell) => (cell === "" ? "" : "")))
    setUserGrid(emptyGrid)
    setTimeLeft(gameData[0].timeLimit)
    setIsGameActive(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const currentGameData = gameData[currentPhase]
  const progress = ((currentPhase + (checkPhaseComplete() ? 1 : 0)) / gameData.length) * 100

  if (gameCompleted) {
    const totalStars = stars.reduce((sum, star) => sum + star, 0)
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4 flex items-center justify-center">
        <Card className="w-full max-w-md text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <Trophy className="w-16 h-16 text-accent" />
            </div>
            <CardTitle className="text-2xl text-primary">Parabéns!</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Você completou todas as fases do jogo de cruzadinha sobre Gerenciamento de Comunicação!
            </p>
            <div className="flex justify-center space-x-1">
              {stars.map((star, index) => (
                <div key={index} className="flex">
                  {[...Array(3)].map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={`w-6 h-6 ${starIndex < star ? "text-accent fill-accent" : "text-muted-foreground"}`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <p className="text-lg font-semibold">Total: {totalStars}/9 estrelas</p>
            <Button onClick={restartGame} className="w-full">
              <RefreshCw className="w-4 h-4 mr-2" />
              Jogar Novamente
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      {showCongrats && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-sm text-center phase-transition">
            <CardContent className="p-6">
              <div className="flex justify-center mb-4">
                {[...Array(stars[currentPhase])].map((_, index) => (
                  <Star
                    key={index}
                    className="w-8 h-8 text-accent fill-accent star-animation"
                    style={{ animationDelay: `${index * 0.2}s` }}
                  />
                ))}
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">Fase Completa!</h3>
              <p className="text-muted-foreground">
                Você ganhou {stars[currentPhase]} estrela{stars[currentPhase] !== 1 ? "s" : ""}!
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-2">
            <MessageSquare className="w-8 h-8 text-primary mr-2" />
            <h1 className="text-3xl font-bold text-primary">Cruzadinha: Gerenciamento de Comunicação</h1>
          </div>
          <Progress value={progress} className="w-full max-w-md mx-auto" />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Game Board */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center">
                    <Badge variant="default" className="mr-2 bg-slate-800 text-white">
                      Fase {currentPhase + 1}
                    </Badge>
                    {currentGameData.title}
                  </CardTitle>
                  <div className="flex items-center space-x-2">
                    <Clock
                      className={`w-5 h-5 ${timeLeft < 30 ? "text-destructive timer-pulse" : "text-muted-foreground"}`}
                    />
                    <span className={`font-mono text-lg ${timeLeft < 30 ? "text-destructive timer-pulse" : ""}`}>
                      {formatTime(timeLeft)}
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-8 gap-1 mb-4 max-w-md mx-auto">
                  {currentGameData.grid.map((row, rowIndex) =>
                    row.map((cell, colIndex) => {
                      const isBlocked = cell === ""
                      const hasNumber = currentGameData.words.some(
                        (word) => word.startRow === rowIndex && word.startCol === colIndex,
                      )
                      const wordNumber = currentGameData.words.find(
                        (word) => word.startRow === rowIndex && word.startCol === colIndex,
                      )?.number

                      return (
                        <div key={`${rowIndex}-${colIndex}`} className="relative">
                          {hasNumber && (
                            <div className="absolute -top-1 -left-1 bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center z-10">
                              {wordNumber}
                            </div>
                          )}
                          <input
                            type="text"
                            maxLength={1}
                            value={userGrid[rowIndex]?.[colIndex] || ""}
                            onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                            disabled={isBlocked || !isGameActive}
                            className={`
                              w-8 h-8 text-center text-sm font-bold border-2 rounded crossword-cell
                              ${
                                isBlocked
                                  ? "bg-muted border-muted cursor-not-allowed"
                                  : "bg-input border-border focus:border-ring focus:outline-none"
                              }
                              ${
                                userGrid[rowIndex]?.[colIndex] &&
                                checkWord(
                                  currentGameData.words.find((word) => {
                                    if (word.direction === "horizontal") {
                                      return (
                                        word.startRow === rowIndex &&
                                        colIndex >= word.startCol &&
                                        colIndex < word.startCol + word.word.length
                                      )
                                    } else {
                                      return (
                                        word.startCol === colIndex &&
                                        rowIndex >= word.startRow &&
                                        rowIndex < word.startRow + word.word.length
                                      )
                                    }
                                  }) || { word: "", startRow: 0, startCol: 0, direction: "horizontal" },
                                )
                                  ? "bg-accent/20 border-accent"
                                  : ""
                              }
                            `}
                          />
                        </div>
                      )
                    }),
                  )}
                </div>

                <div className="flex justify-center space-x-2">
                  {!isGameActive && timeLeft > 0 && (
                    <Button onClick={startGame} className="bg-primary hover:bg-primary/90">
                      Iniciar Fase
                    </Button>
                  )}
                  <Button onClick={restartPhase} variant="outline">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reiniciar Fase
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Stars */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Progresso</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {gameData.map((phase, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm">Fase {index + 1}</span>
                      <div className="flex">
                        {[...Array(3)].map((_, starIndex) => (
                          <Star
                            key={starIndex}
                            className={`w-4 h-4 ${
                              starIndex < stars[index] ? "text-accent fill-accent" : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Clues */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Dicas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {currentGameData.words.map((word, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center">
                        <Badge variant="outline" className="mr-2 text-xs">
                          {word.number}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {word.direction === "horizontal" ? "Horizontal" : "Vertical"}
                        </span>
                      </div>
                      <p className="text-sm">{word.clue}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Como Jogar</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-2 text-muted-foreground">
                  <p>• Clique em "Iniciar Fase" para começar</p>
                  <p>• Preencha as palavras usando as dicas</p>
                  <p>• Complete antes do tempo para mais estrelas</p>
                  <p>• 3 estrelas: 70%+ do tempo restante</p>
                  <p>• 2 estrelas: 40%+ do tempo restante</p>
                  <p>• 1 estrela: Completou a fase</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
