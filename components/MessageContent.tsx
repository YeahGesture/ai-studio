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
    return <div className="text-sm leading-relaxed whitespace-pre-wrap">{content}</div>;
  }

  return (
    <div className="prose prose-sm max-w-none prose-invert">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // Headers - consistent with dark theme
          h1: ({ children }) => (
            <h1 className="text-lg font-bold text-white mb-3 mt-4 border-b border-gray-600 pb-1">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-bold text-white mb-2 mt-3">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-bold text-white mb-2 mt-2">
              {children}
            </h3>
          ),
          
          // Paragraphs - proper dark theme colors
          p: ({ children }) => (
            <p className="text-gray-200 mb-3 leading-relaxed text-sm">
              {children}
            </p>
          ),
          
          // Lists - dark theme styling
          ul: ({ children }) => (
            <ul className="list-disc list-inside mb-3 space-y-1 text-gray-200 ml-2">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside mb-3 space-y-1 text-gray-200 ml-2">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-gray-200 text-sm">
              {children}
            </li>
          ),
          
          // Code - terminal-style dark theme
          code: ({ className, children }) => {
            const isInline = !className;
            
            if (isInline) {
              return (
                <code className="bg-gray-800 text-green-400 px-2 py-0.5 rounded text-xs font-mono border border-gray-700">
                  {children}
                </code>
              );
            }
            
            return (
              <code className={`${className} block bg-black text-gray-200 p-4 rounded border border-gray-600 overflow-x-auto text-xs font-mono leading-relaxed`}>
                {children}
              </code>
            );
          },
          
          pre: ({ children }) => (
            <pre className="mb-4 overflow-hidden rounded border border-gray-600">
              {children}
            </pre>
          ),
          
          // Blockquotes - terminal accent
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-green-500 pl-4 py-2 mb-3 text-gray-300 bg-gray-800/30 rounded-r">
              {children}
            </blockquote>
          ),
          
          // Emphasis
          strong: ({ children }) => (
            <strong className="font-bold text-white">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-gray-300">
              {children}
            </em>
          ),
          
          // Links - terminal green
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-400 hover:text-green-300 underline underline-offset-2"
            >
              {children}
            </a>
          ),
          
          // Tables - dark theme
          table: ({ children }) => (
            <div className="overflow-x-auto mb-4">
              <table className="border-collapse border border-gray-600 min-w-full">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gray-800">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border border-gray-600 px-3 py-2 text-left text-sm font-semibold text-white">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-gray-600 px-3 py-2 text-sm text-gray-200">
              {children}
            </td>
          ),
          
          // Horizontal rule
          hr: () => (
            <hr className="border-gray-600 my-4" />
          ),
          
          // Task lists
          input: ({ type, checked }) => {
            if (type === 'checkbox') {
              return (
                <input
                  type="checkbox"
                  checked={checked}
                  readOnly
                  className="mr-2 accent-green-400"
                />
              );
            }
            return <input type={type} checked={checked} readOnly />;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}