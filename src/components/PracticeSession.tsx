import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Timer } from './Timer';
import { ChevronLeft, ChevronRight, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Badge } from './ui/badge';
import { sampleQuestions } from './sample-questions';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useSpeech } from './useSpeech';

interface PracticeSessionProps {
  part: number;
  onExit: () => void;
}

type SessionState = 'ready' | 'question-tts' | 'preparing' | 'answer-prompt' | 'answering' | 'finished';

export function PracticeSession({ part }: PracticeSessionProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [sessionState, setSessionState] = useState<SessionState>('ready');
  const [prepTimeRemaining, setPrepTimeRemaining] = useState(0);
  const [answerTimeRemaining, setAnswerTimeRemaining] = useState(0);

  const questions = sampleQuestions[part] || [];
  const totalQuestions = questions.length;
  const currentQ = questions[currentQuestion];
  
  const { speak, stop, isSpeaking, isSupported } = useSpeech();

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
      // 답변 시간 종료
      setSessionState('finished');
    }
  }, [sessionState, answerTimeRemaining, isSpeaking]);

  const startQuestion = () => {
    if (!currentQ) return;
    
    setPrepTimeRemaining(0);
    setAnswerTimeRemaining(0);
    setSessionState('question-tts');
  };

  const nextQuestion = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSessionState('ready');
      setPrepTimeRemaining(0);
      setAnswerTimeRemaining(0);
      stop();
    }
  };

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSessionState('ready');
      setPrepTimeRemaining(0);
      setAnswerTimeRemaining(0);
      stop();
    }
  };

  const resetQuestion = () => {
    setSessionState('ready');
    setPrepTimeRemaining(0);
    setAnswerTimeRemaining(0);
    stop();
  };

  const getStateText = () => {
    switch (sessionState) {
      case 'ready':
        return '시작 준비';
      case 'question-tts':
        return '질문 재생 중';
      case 'preparing':
        return '준비 중';
      case 'answer-prompt':
        return '답변 시작';
      case 'answering':
        return '답변 중';
      case 'finished':
        return '완료';
    }
  };

  const getStateColor = () => {
    switch (sessionState) {
      case 'ready':
        return 'bg-secondary text-secondary-foreground';
      case 'question-tts':
      case 'preparing':
        return 'bg-[#fff9e5] text-[#b8860b] border-[#ffd400]/30';
      case 'answer-prompt':
      case 'answering':
        return 'bg-[#e5fff9] text-[#008570] border-[#00c7ae]/30';
      case 'finished':
        return 'bg-accent text-accent-foreground border-primary/30';
    }
  };

  if (!currentQ) {
    return (
      <Card className="shadow-none">
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">문제를 불러올 수 없습니다.</p>
        </CardContent>
      </Card>
    );
  }

  const progress = ((currentQuestion + 1) / totalQuestions) * 100;
  const isActive = sessionState === 'preparing' || sessionState === 'question-tts';

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Progress Bar */}
      <Card className="shadow-sm border">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <span className="text-xs text-muted-foreground">진행 상황</span>
              <div className="text-sm font-medium text-foreground mt-0.5">
                문제 {currentQuestion + 1} / {totalQuestions}
              </div>
            </div>
            <Badge className={`${getStateColor()} border text-xs px-3 py-1`} variant="secondary">{getStateText()}</Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Question Card */}
      <Card className="shadow-sm border">
        <CardHeader className="p-5 sm:p-6 pb-4 border-b bg-secondary/20">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">파트 {part}</Badge>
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
            <div className="flex items-start justify-between gap-3 mb-4">
              <Badge variant="secondary" className="border border-border text-xs">質問 {currentQuestion + 1}</Badge>
              {isSupported && currentQ.questionJp && (
                <Button
                  onClick={() => {
                    if (isSpeaking) {
                      stop();
                    } else {
                      speak(currentQ.questionJp!, 'ja-JP');
                    }
                  }}
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1.5 text-xs bg-card hover:bg-primary hover:text-primary-foreground hover:border-primary"
                >
                  {isSpeaking ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      정지
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5" />
                      듣기
                    </>
                  )}
                </Button>
              )}
            </div>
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

          {/* Tips */}
          {currentQ.tips && (
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200/60 shadow-sm">
              <div className="flex items-start gap-2">
                <span className="text-lg">💡</span>
                <div>
                  <p className="text-xs text-purple-700 font-medium mb-1">학습 팁</p>
                  <p className="text-sm text-purple-900/80 leading-relaxed">{currentQ.tips}</p>
                </div>
              </div>
            </div>
          )}

          {/* Sample Answer (shown after finishing) */}
          {sessionState === 'finished' && currentQ.sampleAnswer && (
            <div className="bg-[#e5fff9] p-4 rounded-xl border border-[#00c7ae]/30 shadow-sm">
              <div className="flex items-start gap-2">
                <span className="text-lg">✅</span>
                <div>
                  <p className="text-xs text-[#00a88e] font-medium mb-1">예시 답변</p>
                  <p className="text-sm text-[#006b5a] leading-relaxed">{currentQ.sampleAnswer}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-3">
            {sessionState === 'ready' && (
              <Button onClick={startQuestion} className="flex-1 h-14 shadow-sm rounded-xl" size="lg">
                연습 시작
              </Button>
            )}
            {(sessionState === 'question-tts' || sessionState === 'preparing' || sessionState === 'answer-prompt' || sessionState === 'answering') && (
              <Button onClick={resetQuestion} variant="secondary" className="flex-1 h-14 shadow-sm rounded-xl hover:bg-secondary/80" size="lg">
                <RotateCcw className="w-4 h-4 mr-2" />
                다시 시작
              </Button>
            )}
            {sessionState === 'finished' && (
              <>
                <Button onClick={resetQuestion} variant="outline" className="flex-1 h-14 shadow-sm rounded-xl" size="lg">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  다시 연습
                </Button>
                {currentQuestion < totalQuestions - 1 && (
                  <Button onClick={nextQuestion} className="flex-1 h-14 shadow-sm rounded-xl" size="lg">
                    다음 문제
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          onClick={previousQuestion}
          disabled={currentQuestion === 0}
          variant="ghost"
          className="h-10 hover:bg-secondary text-sm"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          이전
        </Button>
        <Button
          onClick={nextQuestion}
          disabled={currentQuestion === totalQuestions - 1}
          variant="ghost"
          className="h-10 hover:bg-secondary text-sm"
        >
          다음
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
