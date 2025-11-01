import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Clock, FileText, MessageSquare, Mic, Users, BookOpen, Image } from 'lucide-react';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { useState } from 'react';

interface PartInfo {
  id: number;
  title: string;
  titleJp: string;
  description: string;
  questions: number;
  prepTime: number;
  answerTime: number;
  icon: React.ReactNode;
  difficulty: 'easy' | 'medium' | 'hard';
}

const parts: PartInfo[] = [
  {
    id: 1,
    title: '자기소개',
    titleJp: '自己紹介',
    description: '기본적인 자기소개 질문에 답하기',
    questions: 4,
    prepTime: 0,
    answerTime: 10,
    icon: <Users className="w-6 h-6" />,
    difficulty: 'easy',
  },
  {
    id: 2,
    title: '그림 보고 답하기',
    titleJp: '簡単な応答',
    description: '제시된 그림을 보고 간단히 답하기',
    questions: 4,
    prepTime: 3,
    answerTime: 6,
    icon: <Image className="w-6 h-6" />,
    difficulty: 'easy',
  },
  {
    id: 3,
    title: '대화 완성',
    titleJp: '敏速な応答',
    description: '대화 상황에서 신속하게 응답하기',
    questions: 5,
    prepTime: 2,
    answerTime: 15,
    icon: <MessageSquare className="w-6 h-6" />,
    difficulty: 'medium',
  },
  {
    id: 4,
    title: '일상 화제 설명',
    titleJp: '短い応답',
    description: '일상적인 주제에 대해 짧게 설명하기',
    questions: 5,
    prepTime: 15,
    answerTime: 25,
    icon: <BookOpen className="w-6 h-6" />,
    difficulty: 'medium',
  },
  {
    id: 5,
    title: '의견 제시',
    titleJp: '長い応答',
    description: '특정 주제에 대한 자신의 의견 제시하기',
    questions: 4,
    prepTime: 30,
    answerTime: 50,
    icon: <FileText className="w-6 h-6" />,
    difficulty: 'hard',
  },
  {
    id: 6,
    title: '상황 대응',
    titleJp: '場面設定',
    description: '주어진 상황에 적절하게 대응하기',
    questions: 3,
    prepTime: 30,
    answerTime: 40,
    icon: <Mic className="w-6 h-6" />,
    difficulty: 'hard',
  },
  {
    id: 7,
    title: '스토리 구성',
    titleJp: '連続した絵',
    description: '연속된 그림을 보고 이야기 만들기',
    questions: 1,
    prepTime: 30,
    answerTime: 90,
    icon: <Clock className="w-6 h-6" />,
    difficulty: 'hard',
  },
];

interface PartSelectorProps {
  onSelectPart: (partId: number) => void;
  onStartFullTest: (testNumber: 1 | 2 | 3, skipPart1?: boolean) => void;
}

export function PartSelector({ onSelectPart, onStartFullTest }: PartSelectorProps) {
  const [skipPart1, setSkipPart1] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'hard':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return '초급';
      case 'medium':
        return '중급';
      case 'hard':
        return '고급';
      default:
        return '';
    }
  };

  return (
    <div>
      <div className="mb-8">
        <div className="inline-block px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm mb-4">
          일본어 말하기 능력 시험
        </div>
        <h2 className="text-foreground mb-2 text-3xl">SJPT 시험 준비</h2>
        <p className="text-muted-foreground">
          총 7개 파트, 26문항 • 평가 영역: 문법, 어휘, 발음, 유창성
        </p>
      </div>

      {/* Full Test Selection */}
      <div className="mb-10">
        <div className="mb-4">
          <h3 className="text-foreground mb-1">모의시험</h3>
          <p className="text-muted-foreground text-sm">
            실제 시험과 동일하게 파트 1~7을 연속으로 진행합니다
          </p>
        </div>
        
        <Card className="border-2 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center space-x-2.5 p-3.5 bg-secondary/50 rounded-xl border border-border/50">
              <Checkbox 
                id="skip-part1" 
                checked={skipPart1}
                onCheckedChange={(checked) => setSkipPart1(checked === true)}
              />
              <label
                htmlFor="skip-part1"
                className="text-sm cursor-pointer select-none flex-1"
              >
                파트 1 (자기소개) 건너뛰기
              </label>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <Button 
                onClick={() => onStartFullTest(1, skipPart1)}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-none h-14 w-full rounded-xl"
              >
                <div className="text-center">
                  <div>모의시험 1</div>
                  <div className="text-xs opacity-80">약 30분</div>
                </div>
              </Button>
              <Button 
                onClick={() => onStartFullTest(2, skipPart1)}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-none h-14 w-full rounded-xl"
              >
                <div className="text-center">
                  <div>모의시험 2</div>
                  <div className="text-xs opacity-80">약 30분</div>
                </div>
              </Button>
              <Button 
                onClick={() => onStartFullTest(3, skipPart1)}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-none h-14 w-full rounded-xl"
              >
                <div className="text-center">
                  <div>모의시험 3</div>
                  <div className="text-xs opacity-80">약 30분</div>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-4">
        <h3 className="text-foreground mb-1">파트별 연습</h3>
        <p className="text-muted-foreground text-sm">
          원하는 파트를 선택하여 집중 연습하세요
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {parts.map((part) => (
          <Card
            key={part.id}
            className="hover:border-primary hover:shadow-lg transition-all cursor-pointer group border-2 shadow-sm overflow-hidden"
            onClick={() => onSelectPart(part.id)}
          >
            <CardHeader className="p-5 pb-4">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-primary/10 text-primary rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                  {part.icon}
                </div>
                <Badge className={`${getDifficultyColor(part.difficulty)} text-xs`} variant="secondary">
                  {getDifficultyText(part.difficulty)}
                </Badge>
              </div>
              <div className="space-y-1">
                <div className="text-xs text-muted-foreground">파트 {part.id}</div>
                <CardTitle className="text-base leading-tight">
                  {part.title}
                </CardTitle>
                <CardDescription className="text-sm">{part.titleJp}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <p className="text-muted-foreground text-xs mb-4 line-clamp-2">{part.description}</p>
              <div className="space-y-2 mb-4 p-3 bg-secondary/30 rounded-lg">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">문항</span>
                  <span className="text-foreground font-medium">{part.questions}개</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">준비</span>
                  <span className="text-foreground font-medium">{part.prepTime}초</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">답변</span>
                  <span className="text-foreground font-medium">{part.answerTime}초</span>
                </div>
              </div>
              <Button className="w-full h-10 shadow-none bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors rounded-lg text-sm">
                연습 시작
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="mt-10 bg-secondary/50 border-border shadow-none">
        <CardHeader className="p-5 sm:p-6">
          <CardTitle>시험 정보</CardTitle>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 pt-0">
          <div className="grid sm:grid-cols-2 gap-5 text-sm">
            <div className="space-y-2.5">
              <p className="text-foreground">
                <strong>시험 구성:</strong> 7개 파트, 총 26문항
              </p>
              <p className="text-foreground">
                <strong>소요 시간:</strong> 약 50분 (오리엔테이션 20분 + 본시험 30분)
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="text-foreground">
                <strong>평가 영역:</strong> 문법, 어휘, 발음, 유창성
              </p>
              <p className="text-foreground">
                <strong>레벨:</strong> Level 1 ~ Level 10
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
