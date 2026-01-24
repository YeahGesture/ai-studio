'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

interface MessageContentProps {
  content: string;
  isUser?: boolean;
}

export function MessageContent({ content, isUser = false }: MessageContentProps) {
  if (isUser) {
    // User messages don't need markdown processing
    return <div className="text-sm leading-relaxed text-white">{content}</div>;
  }

  return (
    <div className="prose prose-sm max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // Customize heading styles
          h1: ({ children }) => (
            <h1 className="text-xl font-bold text-gray-900 mb-3 mt-4">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-lg font-bold text-gray-900 mb-2 mt-3">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base font-bold text-gray-900 mb-2 mt-2">{children}</h3>
          ),
          // Customize paragraph
          p: ({ children }) => (
            <p className="text-gray-700 mb-3 leading-relaxed">{children}</p>
          ),
          // Customize lists
          ul: ({ children }) => (
            <ul className="list-disc list-inside mb-3 space-y-1 text-gray-700">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside mb-3 space-y-1 text-gray-700">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="text-gray-700 ml-2">{children}</li>
          ),
          // Customize code blocks
          code: ({ className, children }) => {
            const isInline = !className;

            if (isInline) {
              return (
                <code className="bg-gray-100 text-blue-600 px-1.5 py-0.5 rounded text-xs font-mono">
                  {children}
                </code>
              );
            }

            return (
              <code className={`${className} block bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs font-mono leading-relaxed`}>
                {children}
              </code>
            );
          },
          // Customize pre (wraps code blocks)
          pre: ({ children }) => (
            <pre className="mb-4 overflow-hidden rounded-lg">{children}</pre>
          ),
          // Customize blockquotes
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-blue-500 pl-4 py-2 mb-3 italic text-gray-600">
              {children}
            </blockquote>
          ),
          // Customize strong/bold
          strong: ({ children }) => (
            <strong className="font-bold text-blue-600">{children}</strong>
          ),
          // Customize links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 underline"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
