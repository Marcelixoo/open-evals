import React, { useEffect, useState } from 'react';

import { DynamicIcon } from 'lucide-react/dynamic';

import { Button } from '@/components/ui/button';
import type { Article } from '@/types/models';
import { MetadataTable } from './MetadataTable';
import { ImageCarousel } from './ImageCarousel';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Check, Copy, CopyCheck, CopyX } from 'lucide-react';
import { toast } from 'sonner';

const defaultPrompt = `Analyze the provided image of a clothing label. Extract the following information in a structured JSON format:

1.  **sizes**: An object containing size information.
    -   'int': The international size (e.g., 'S', 'M', 'L', 'XL').
    -   'eu': The European size if available.
2.  **labelMaterial**: The material of the label itself (e.g., 'woven', 'printed'). If not determinable, use null.
3.  **materialFit**: Any text related to the fit or style (e.g., 'regular fit', 'slim fit'). If not available, use null.
4.  **brand**: The brand name.
5.  **blur**: A simple "Yes" or "No" indicating if the text is blurry and hard to read.
6.  **notes**: A brief summary of your findings, including any ambiguities or multiple sizes found.

Return ONLY the JSON object. Do not include any explanatory text before or after the JSON.`;

const mockGeminiResponse = `{
  "sizes": {
    "int": "L",
    "eu": "42"
  },
  "labelMaterial": "Woven",
  "materialFit": "Regular Fit",
  "brand": "Awesome Apparel",
  "blur": "No",
  "notes": "The label is clearly visible. Both international and EU sizes are present. Brand name is crisp."
}`;

type LlmInput = {
  articleId: string;
  imageUrls: string[];
  prompt: string;
  modelName: string;
};

type LlmOutput = Record<string, unknown> | null;

async function predict(payload: LlmInput): Promise<LlmOutput> {
  const response = await fetch('http://localhost:8000/predict', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      article_id: payload.articleId,
      image_urls: payload.imageUrls,
      prompt: payload.prompt,
      model_name: payload.modelName,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Prediction failed: ${response.status} ${errorText}`);
  }

  const result = await response.json();
  return result;
}

async function simulate(payload: LlmInput): Promise<LlmOutput> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        console.log('simulating:payload', payload);
        const parsed = JSON.parse(mockGeminiResponse);
        resolve(parsed);
      } catch (err) {
        reject(new Error(`Failed to parse the response. Please ensure it's valid JSON. ${err}`));
      }
    }, 1500);
  });
}

export const AiPlayground: React.FC<{
  initialPrompt?: string;
  articleToDisplay: Article;
  mocked: boolean;
  modelName: string;
}> = ({ initialPrompt = defaultPrompt, articleToDisplay, mocked = false, modelName }) => {
  const defaultPrompt = {
    id: 'default',
    content: initialPrompt,
    createdAt: new Date().toISOString(),
  };
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<LlmOutput>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setResult(null);
  }, [articleToDisplay.articleId]);

  const handleGenerate = () => {
    setIsLoading(true);
    setResult(null);
    setError(null);

    const fire = async (fn: (input: LlmInput) => Promise<LlmOutput>) => {
      try {
        const prediction = await fn({
          articleId: articleToDisplay.articleId,
          imageUrls: articleToDisplay.pictures,
          prompt: prompt.content,
          modelName,
        });
        console.log(prediction);
        setResult(prediction);
      } catch (err) {
        setError(`Failed to parse the response. Please ensure it's valid JSON. ${err}`);
      } finally {
        setIsLoading(false);
      }
    };

    fire(mocked ? simulate : predict);
  };

  const renderResult = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <DynamicIcon name="loader" className="w-10 h-10 animate-spin text-blue-400" />
          <p className="mt-4 font-semibold text-foreground">Generating response...</p>
          <p className="text-sm text-foreground">Communicating with {modelName}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4 bg-red-900/20 rounded-lg">
          <DynamicIcon name="bug" className="w-10 h-10 text-red-400" />
          <p className="mt-3 font-semibold text-red-300">An Error Occurred</p>
          <p className="text-sm text-red-400">{error}</p>
        </div>
      );
    }

    if (!result) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <DynamicIcon name="sparkles" className="w-12 h-12 text-foreground" />
          <p className="mt-4 font-semibold text-foreground">Results will appear here</p>
          <p className="text-sm text-foreground">Edit the prompt and click "Generate"</p>
        </div>
      );
    }

    const copyResults = async () => {
      const json = JSON.stringify(result, null, 2);
      const textToCopy = `Here is the raw prediction data for context:\n\`\`\`json\n${json}\n\`\`\`\n---\n`;

      try {
        await navigator.clipboard.writeText(textToCopy);
      } catch (err) {
        console.error(`Could not copy rawPrediction to clipboard ${err}`);
      }
    };

    return (
      <div className="relative pt-12">
        <Button
          variant="secondary"
          className="absolute top-0 right-0"
          onClick={() => copyResults()}
        >
          <Copy />
        </Button>
        <MetadataTable
          json={JSON.stringify(result)}
          caption={`Raw output from ${modelName}`}
          withSortedKeys={false}
        />
      </div>
    );
  };

  const [prompts, setPrompts] = useLocalStorage<
    { id: string; content: string; createdAt: string }[]
  >('prompts', []);
  const [saved, setSaved] = useState([defaultPrompt]);

  useEffect(() => {
    const filtered = Object.values(prompts).filter((e) => {
      if (typeof e.id === 'string') return true;
      return false;
    });
    setSaved((prev) => [...prev, ...filtered]);
  }, [prompts]);

  const onPromptSave = async () => {
    const id = await generatePromptHash(prompt.content);
    const newPrompt = {
      id,
      content: prompt.content,
      createdAt: new Date().toISOString(),
    };
    setPrompts((prev) => {
      const filtered = Object.values(prev).filter((e) => {
        if (typeof e.id === 'string') return true;
        return false;
      });
      return {
        ...filtered,
        [newPrompt.id]: {
          ...newPrompt,
        },
      };
    });
    setPrompt(newPrompt);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-h-full w-full h-full overflow-y-auto">
      <div className="flex flex-col space-y-4 h-[75vh]">
        <h3 className="text-base font-semibold text-foreground">Prompt</h3>
        <div className="flex items-center gap-3">
          <Select
            value={prompt.id}
            onValueChange={(value) => {
              const selected = Object.values(saved).find((prompt) => prompt.id === value);
              if (selected) {
                setPrompt(selected);
              }
            }}
          >
            <SelectTrigger className="w-full py-6">
              <SelectValue placeholder="Select a report" />
            </SelectTrigger>
            <SelectContent className="max-w-[40vw]">
              <SelectGroup>
                <SelectLabel>Prompt</SelectLabel>
                {Object.values(saved).map((prompt, index) => (
                  <SelectItem key={`${prompt.id}-${index}`} value={prompt.id}>
                    {prompt.id}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>

          <Button type="submit" variant="outline" className="py-6" onClick={onPromptSave}>
            Save
          </Button>
        </div>
        <ArticleContext currentArticle={articleToDisplay} />
        <div className="w-full h-full relative">
          <Button
            size="icon"
            variant="secondary"
            className="absolute top-0 right-0 m-4"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(prompt.content);

                toast(`Prompt copied to clipboard!`, {
                  duration: 1000,
                });
              } catch (err) {
                console.error('Unexpected failure:', err);
              }
            }}
          >
            <Copy />
          </Button>
          <textarea
            value={prompt.content}
            onChange={(e) =>
              setPrompt({
                id: 'custom',
                content: e.target.value,
                createdAt: new Date().toISOString(),
              })
            }
            className="w-full h-full flex-grow p-3 border border-border rounded-lg resize-none focus:ring-2 transition font-mono text-sm text-foreground"
            aria-label="Prompt editor"
            rows={15}
          />
        </div>
        <Button
          onClick={handleGenerate}
          disabled={isLoading}
          className="w-full flex items-center justify-center space-x-2 px-4 py-6 text-sm font-medium disabled:cursor-wait"
        >
          <DynamicIcon
            name={isLoading ? 'loader' : 'wand-sparkles'}
            className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`}
          />
          <span>{isLoading ? 'Generating...' : 'Generate'}</span>
        </Button>
      </div>

      <div className="flex flex-col space-y-4 h-full overflow-auto">
        <h3 className="text-base font-semibold text-foreground">Result</h3>
        <div className="overflow-x-auto rounded-xl min-h-[40vh]">
          <ImageCarousel
            imageUrls={articleToDisplay.pictures}
            caption={`Article ${articleToDisplay.articleId}`}
            className="aspect-[2/2]"
          />
        </div>
        <div
          key={articleToDisplay.articleId}
          className="flex-grow p-4 border border-border bg-card rounded-lg h-full"
        >
          {renderResult()}
        </div>
      </div>
    </div>
  );
};

interface FloatingActionButtonProps {
  onClick: () => void;
  iconName: 'sparkles';
  ariaLabel: string;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onClick,
  ariaLabel,
}) => {
  return (
    <Button
      size="icon"
      onClick={onClick}
      aria-label={ariaLabel}
      className="fixed bottom-6 right-6 z-40 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white shadow-lg hover:shadow-xl transform hover:scale-110 transition-all duration-300 ease-in-out focus:outline-none focus:ring-4 focus:ring-blue-300"
    >
      <DynamicIcon name="sparkles" className="w-8 h-8" />
    </Button>
  );
};

async function generatePromptHash(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-1', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function ArticleContext({ currentArticle }: { currentArticle: Article }) {
  const [isPredictionCopied, setIsPredictionCopied] = useState(false);

  useEffect(() => {
    if (!isPredictionCopied) return;

    const timeout = setTimeout(() => setIsPredictionCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [isPredictionCopied]);

  const copyRawPrediction = async () => {
    const parsed = JSON.parse(currentArticle.rawPrediction || '{}');
    const json = JSON.stringify(parsed, null, 2);
    const textToCopy = `Here is the raw prediction data for context:\n\`\`\`json\n${json}\n\`\`\`\n---\n`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setIsPredictionCopied(true);
    } catch (err) {
      console.error(`Could not copy rawPrediction to clipboard ${err}`);
    }
  };

  return (
    <div className="p-3 bg-card border border-border rounded-lg animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">Article Context Available</p>
          <p className="text-xs text-accent-foreground">
            Using data from article #{currentArticle.articleId.split('-')[0]}
          </p>
        </div>
        <Button variant="secondary" onClick={() => copyRawPrediction()}>
          {isPredictionCopied ? <CopyCheck /> : <Copy />}
          {/* // <Icon name={isPredictionCopied ? 'check' : 'copy'} className="w-4 h-4" /> */}
          <span>{isPredictionCopied ? 'Copied!' : 'Copy Raw Prediction'}</span>
        </Button>
      </div>
    </div>
  );
}
