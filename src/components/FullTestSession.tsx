import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Timer } from './Timer';
import { ChevronRight, CheckCircle2, Trophy } from 'lucide-react';
import { Badge } from './ui/badge';
import { getTestQuestions } from './sample-questions';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useSpeech } from './useSpeech';

interface FullTestSessionProps {
  onExit: () => void;
  testNumber: 1 | 2 | 3;
  skipPart1?: boolean;
}

type SessionState = 'intro' | 'question-tts' | 'preparing' | 'answer-prompt' | 'answering' | 'transition' | 'completed';

export function FullTestSession({ onExit, testNumber, skipPart1 = false }: FullTestSessionProps) {
  const [currentPart, setCurrentPart] = useState(skipPart1 ? 2 : 1);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [sessionState, setSessionState] = useState<SessionState>('intro');
  const [prepTimeRemaining, setPrepTimeRemaining] = useState(0);
  const [answerTimeRemaining, setAnswerTimeRemaining] = useState(0);

  // Get all questions for current part from selected test
  const testQuestions = getTestQuestions(testNumber);
  const currentPartQuestions = testQuestions[currentPart] || [];
  const currentQ = currentPartQuestions[currentQuestion];
  
  const { speak, stop, isSpeaking, isSupported } = useSpeech();
  
  // Calculate total progress (across all parts)
  const getTotalQuestions = () => {
    let total = Object.values(testQuestions).reduce((acc, questions) => acc + questions.length, 0);
    if (skipPart1 && testQuestions[1]) {
      total -= testQuestions[1].length;
    }
    return total;
  };

  const getCurrentQuestionNumber = () => {
    let count = 0;
    const startPart = skipPart1 ? 2 : 1;
    for (let i = startPart; i < currentPart; i++) {
      count += (testQuestions[i] || []).length;
    }
    return count + currentQuestion + 1;
  };

  const totalQuestions = getTotalQuestions();
  const currentQuestionNumber = getCurrentQuestionNumber();
  const overallProgress = (currentQuestionNumber / totalQuestions) * 100;

  const partTitles: Record<number, string> = {
    1: '자기소개',
    2: '그림 보고 답하기',
    3: '대화 완성',
    4: '일상 화제 설명',
    5: '의견 제시',
    6: '상황 대응',
    7: '스토리 구성',
  };

  // Step 1: 질문 TTS 재생
  useEffect(() => {
    if (sessionState === 'question-tts' && currentQ?.questionJp && isSupported) {
      speak(currentQ.questionJp, 'ja-JP', () => {
        // 질문 TTS 완료 → 준비 시간으로 전환
        if (currentQ.prepTime > 0) {
          setPrepTimeRemaining(currentQ.prepTime);
          setSessionState('preparing');
        } else {
          // 준비 시간이 0이면 바로 답변 프롬프트로
          setSessionState('answer-prompt');
        }
      });
    } else if (sessionState === 'question-tts' && !isSupported) {
      // TTS 미지원 시 바로 준비 시간으로
      if (currentQ.prepTime > 0) {
        setPrepTimeRemaining(currentQ.prepTime);
        setSessionState('preparing');
      } else {
        setSessionState('answer-prompt');
      }
    }
  }, [sessionState, currentQ, isSupported, speak]);

  // Step 2: 준비 시간 타이머
  useEffect(() => {
    if (sessionState === 'preparing' && prepTimeRemaining > 0 && !isSpeaking) {
      const timer = setTimeout(() => {
        setPrepTimeRemaining(prepTimeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (sessionState === 'preparing' && prepTimeRemaining === 0) {
      // 준비 시간 종료 → 답변 프롬프트로
      setSessionState('answer-prompt');
    }
  }, [sessionState, prepTimeRemaining, isSpeaking]);

  // Step 3: "答えてください" TTS 재생
  useEffect(() => {
    if (sessionState === 'answer-prompt' && isSupported) {
      speak('答えてください', 'ja-JP', () => {
        // 답변 프롬프트 완료 → 답변 시간 시작
        setAnswerTimeRemaining(currentQ.answerTime);
        setSessionState('answering');
      });
    } else if (sessionState === 'answer-prompt' && !isSupported) {
      // TTS 미지원 시 바로 답변 시간 시작
      setAnswerTimeRemaining(currentQ.answerTime);
      setSessionState('answering');
    }
  }, [sessionState, currentQ, isSupported, speak]);

  // Step 4: 답변 시간 타이머
  useEffect(() => {
    if (sessionState === 'answering' && answerTimeRemaining > 0 && !isSpeaking) {
      const timer = setTimeout(() => {
        setAnswerTimeRemaining(answerTimeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (sessionState === 'answering' && answerTimeRemaining === 0) {
      // 답변 시간 종료 → 다음 문제로
      moveToNextQuestion();
    }
  }, [sessionState, answerTimeRemaining, isSpeaking]);

  const moveToNextQuestion = () => {
    const isLastQuestionInPart = currentQuestion === currentPartQuestions.length - 1;
    const isLastPart = currentPart === 7;

    if (isLastQuestionInPart) {
      if (isLastPart) {
        // 모든 테스트 완료
        setSessionState('completed');
      } else {
        // 다음 파트로 전환
        setSessionState('transition');
      }
    } else {
      // 같은 파트 내 다음 문제로
      setCurrentQuestion(currentQuestion + 1);
      setPrepTimeRemaining(0);
      setAnswerTimeRemaining(0);
      setSessionState('question-tts');
    }
  };

  const startTest = () => {
    setPrepTimeRemaining(0);
    setAnswerTimeRemaining(0);
    setSessionState('question-tts');
  };

  const moveToNextPart = () => {
    setCurrentPart(currentPart + 1);
    setCurrentQuestion(0);
    setPrepTimeRemaining(0);
    setAnswerTimeRemaining(0);
    setSessionState('question-tts');
  };

  const getStateText = () => {
    switch (sessionState) {
      case 'intro':
        return '시작 대기';
      case 'question-tts':
        return '질문 재생 중';
      case 'preparing':
        return '준비 중';
      case 'answer-prompt':
        return '답변 시작';
      case 'answering':
        return '답변 중';
      case 'transition':
        return '파트 전환';
      case 'completed':
        return '완료';
    }
  };

  const getStateColor = () => {
    switch (sessionState) {
      case 'intro':
      case 'transition':
        return 'bg-secondary text-secondary-foreground';
      case 'question-tts':
      case 'preparing':
        return 'bg-[#fff9e5] text-[#b8860b] border-[#ffd400]/30';
      case 'answer-prompt':
      case 'answering':
        return 'bg-[#e5fff9] text-[#008570] border-[#00c7ae]/30';
      case 'completed':
        return 'bg-accent text-accent-foreground border-primary/30';
    }
  };

  // Intro screen
  if (sessionState === 'intro') {
    return (
      <div className="max-w-5xl mx-auto space-y-5">
        <Card className="shadow-sm border">
          <CardHeader className="p-6 sm:p-8 border-b bg-gradient-to-br from-primary/5 to-primary/10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                <span className="text-primary-foreground text-xl font-semibold">{testNumber}</span>
              </div>
              <div>
                <CardTitle className="text-2xl">모의시험 {testNumber}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">실전과 동일한 환경으로 진행됩니다</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 sm:p-8 space-y-6">
            <Alert className="border-primary/20 bg-primary/5">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <AlertTitle>시험 안내</AlertTitle>
              <AlertDescription>
                {skipPart1 ? `파트 2~7, 총 ${totalQuestions}문항` : `전체 7개 파트, 총 ${totalQuestions}문항`}을 실제 시험과 동일하게 진행합니다.
                한 번 시작하면 중간에 멈출 수 없으니 준비가 되면 시작하세요.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <h3 className="font-semibold text-foreground">시험 구성</h3>
              <div className="grid gap-2.5">
                {Object.entries(partTitles)
                  .filter(([part]) => !skipPart1 || parseInt(part) !== 1)
                  .map(([part, title]) => (
                  <div key={part} className="flex items-center justify-between p-4 bg-secondary/40 hover:bg-secondary/60 rounded-xl border border-border/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-xs">파트 {part}</Badge>
                      <span className="text-sm font-medium">{title}</span>
                    </div>
                    <span className="text-sm text-muted-foreground font-medium">
                      {testQuestions[parseInt(part)]?.length || 0}문항
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Button onClick={startTest} className="w-full h-14 shadow-sm rounded-xl text-base" size="lg">
              모의시험 시작
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Part transition screen
  if (sessionState === 'transition') {
    return (
      <div className="max-w-5xl mx-auto space-y-5">
        <Card className="shadow-sm border">
          <CardHeader className="p-6 sm:p-8 pb-5 border-b bg-secondary/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs text-muted-foreground">전체 진행률</span>
                <div className="text-sm font-medium text-foreground mt-0.5">
                  {currentQuestionNumber} / {totalQuestions} 문항
                </div>
              </div>
              <Badge className={`${getStateColor()} border text-xs px-3 py-1`} variant="secondary">{getStateText()}</Badge>
            </div>
            <Progress value={overallProgress} className="h-2 mb-5" />
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle className="text-xl">파트 {currentPart} 완료</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6 sm:p-8 space-y-5">
            <Alert className="border-primary/20 bg-primary/5">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <AlertTitle>다음 파트</AlertTitle>
              <AlertDescription>
                파트 {currentPart + 1}: {partTitles[currentPart + 1]}
              </AlertDescription>
            </Alert>

            <Button onClick={moveToNextPart} className="w-full h-14 shadow-sm rounded-xl text-base" size="lg">
              다음 파트 시작
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Completion screen
  if (sessionState === 'completed') {
    return (
      <div className="max-w-5xl mx-auto space-y-5">
        <Card className="shadow-sm border">
          <CardContent className="p-10 sm:p-12 text-center space-y-8">
            <div className="flex justify-center">
              <div className="w-24 h-24 bg-gradient-to-br from-[#e5fff9] to-[#b3f5e8] rounded-2xl flex items-center justify-center shadow-lg">
                <Trophy className="w-12 h-12 text-[#008570]" />
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="text-3xl font-bold text-foreground">모의시험 완료!</h2>
              <p className="text-muted-foreground text-lg">
                총 {totalQuestions}문항을 모두 완료하셨습니다.
              </p>
              <div className="inline-block mt-4 px-6 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                수고하셨습니다 🎉
              </div>
            </div>
            <Button onClick={onExit} className="h-14 shadow-sm rounded-xl px-8 text-base" size="lg">
              처음으로 돌아가기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Question screen
  if (!currentQ) {
    return (
      <Card className="shadow-none">
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">문제를 불러올 수 없습니다.</p>
        </CardContent>
      </Card>
    );
  }

  const isActive = sessionState === 'preparing' || sessionState === 'question-tts';

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Progress Bar */}
      <Card className="shadow-sm border">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-xs text-muted-foreground">전체 진행률</span>
              <div className="text-sm font-medium text-foreground mt-0.5">
                문항 {currentQuestionNumber} / {totalQuestions} • 파트 {currentPart}: {currentQuestion + 1} / {currentPartQuestions.length}
              </div>
            </div>
            <Badge className={`${getStateColor()} border text-xs px-3 py-1`} variant="secondary">{getStateText()}</Badge>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card className="shadow-sm border">
        <CardHeader className="p-5 sm:p-6 pb-4 border-b bg-secondary/20">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">파트 {currentPart}</Badge>
            <CardTitle className="text-lg">
              {currentQ.partTitle}
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* Image for Part 2 */}
          {currentQ.imageUrl && (
            <div className="rounded-2xl overflow-hidden border-2 border-border">
              <ImageWithFallback
                src={currentQ.imageUrl}
                alt="Question image"
                className="w-full h-auto object-cover max-h-[400px]"
              />
            </div>
          )}

          {/* Question */}
          <div className="bg-gradient-to-br from-secondary/30 to-secondary/50 p-5 sm:p-6 rounded-xl border border-border/50">
            <Badge variant="secondary" className="border border-border mb-4 text-xs">
              質問 {currentQuestion + 1}
            </Badge>
            <p className="text-foreground mb-2 leading-relaxed">{currentQ.question}</p>
            {currentQ.questionJp && (
              <p className="text-muted-foreground text-sm">{currentQ.questionJp}</p>
            )}
            {currentQ.context && (
              <div className="mt-4 p-4 bg-card rounded-lg border border-primary/20 shadow-sm">
                <p className="text-sm text-foreground/80 leading-relaxed">{currentQ.context}</p>
              </div>
            )}
          </div>

          {/* Timer Display */}
          <div className="grid sm:grid-cols-2 gap-4">
            <Timer
              label="준비 시간"
              time={isActive ? prepTimeRemaining : currentQ.prepTime}
              totalTime={currentQ.prepTime}
              isActive={sessionState === 'preparing'}
            />
            <Timer
              label="답변 시간"
              time={sessionState === 'answering' ? answerTimeRemaining : currentQ.answerTime}
              totalTime={currentQ.answerTime}
              isActive={sessionState === 'answering'}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
