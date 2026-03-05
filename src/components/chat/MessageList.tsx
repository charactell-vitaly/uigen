"use client";

import { Message } from "ai";
import { cn } from "@/lib/utils";
import { User, Bot, Loader2, FilePlus, FilePen, FileSearch, MoveRight, Trash2, CircleX, type LucideIcon } from "lucide-react";
import { MarkdownRenderer } from "./MarkdownRenderer";

const COMMAND_CONFIG: Record<string, {
  inProgress: string; completed: string;
  Icon: LucideIcon; completedClass: string;
}> = {
  create:      { inProgress: "Creating",       completed: "Created",       Icon: FilePlus,   completedClass: "text-emerald-500" },
  str_replace: { inProgress: "Editing",        completed: "Edited",        Icon: FilePen,    completedClass: "text-emerald-500" },
  view:        { inProgress: "Reading",        completed: "Read",          Icon: FileSearch, completedClass: "text-neutral-400" },
  insert:      { inProgress: "Inserting into", completed: "Inserted into", Icon: FilePen,    completedClass: "text-emerald-500" },
  rename:      { inProgress: "Renaming",       completed: "Renamed",       Icon: MoveRight,  completedClass: "text-emerald-500" },
  delete:      { inProgress: "Deleting",       completed: "Deleted",       Icon: Trash2,     completedClass: "text-red-400"     },
};

function getBasename(path: unknown): string {
  if (typeof path !== "string" || path === "") return "file";
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "file";
}

function isToolError(toolName: string, result: unknown): boolean {
  if (!result || typeof result !== "object") return false;
  const r = result as Record<string, unknown>;
  return toolName === "str_replace_editor" ? r.isError === true : r.success === false;
}

function getToolBadgeInfo(toolName: string, args: Record<string, unknown>, state: string, result: unknown) {
  const command = typeof args?.command === "string" ? args.command : "";
  const file = getBasename(args?.path);
  const config = COMMAND_CONFIG[command];
  const isDone = state === "result";

  if (!config) {
    return { label: toolName, Icon: FilePen, iconClass: "text-neutral-400" };
  }
  if (isDone && isToolError(toolName, result)) {
    return { label: `${config.completed.split(" ")[0]} failed`, Icon: CircleX, iconClass: "text-red-500" };
  }
  if (isDone) {
    return { label: `${config.completed} ${file}`, Icon: config.Icon, iconClass: config.completedClass };
  }
  return { label: `${config.inProgress} ${file}`, Icon: config.Icon, iconClass: "text-blue-500" };
}

interface MessageListProps {
  messages: Message[];
  isLoading?: boolean;
}

export function MessageList({ messages, isLoading }: MessageListProps) {
  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-4 text-center">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 mb-4 shadow-sm">
          <Bot className="h-7 w-7 text-blue-600" />
        </div>
        <p className="text-neutral-900 font-semibold text-lg mb-2">Start a conversation to generate React components</p>
        <p className="text-neutral-500 text-sm max-w-sm">I can help you create buttons, forms, cards, and more</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto px-4 py-6">
      <div className="space-y-6 max-w-4xl mx-auto w-full">
        {messages.map((message) => (
          <div
            key={message.id || message.content}
            className={cn(
              "flex gap-4",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {message.role === "assistant" && (
              <div className="flex-shrink-0">
                <div className="w-9 h-9 rounded-lg bg-white border border-neutral-200 shadow-sm flex items-center justify-center">
                  <Bot className="h-4.5 w-4.5 text-neutral-700" />
                </div>
              </div>
            )}
            
            <div className={cn(
              "flex flex-col gap-2 max-w-[85%]",
              message.role === "user" ? "items-end" : "items-start"
            )}>
              <div className={cn(
                "rounded-xl px-4 py-3",
                message.role === "user" 
                  ? "bg-blue-600 text-white shadow-sm" 
                  : "bg-white text-neutral-900 border border-neutral-200 shadow-sm"
              )}>
                <div className="text-sm">
                  {message.parts ? (
                    <>
                      {message.parts.map((part, partIndex) => {
                        switch (part.type) {
                          case "text":
                            return message.role === "user" ? (
                              <span key={partIndex} className="whitespace-pre-wrap">{part.text}</span>
                            ) : (
                              <MarkdownRenderer
                                key={partIndex}
                                content={part.text}
                                className="prose-sm"
                              />
                            );
                          case "reasoning":
                            return (
                              <div key={partIndex} className="mt-3 p-3 bg-white/50 rounded-md border border-neutral-200">
                                <span className="text-xs font-medium text-neutral-600 block mb-1">Reasoning</span>
                                <span className="text-sm text-neutral-700">{part.reasoning}</span>
                              </div>
                            );
                          case "tool-invocation": {
                            const tool = part.toolInvocation;
                            const { label, Icon, iconClass } = getToolBadgeInfo(
                              tool.toolName,
                              tool.args as Record<string, unknown>,
                              tool.state,
                              tool.state === "result" ? (tool as any).result : undefined
                            );
                            return (
                              <div key={partIndex} className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200">
                                {tool.state !== "result" ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-blue-500 shrink-0" />
                                ) : (
                                  <Icon className={`w-3 h-3 shrink-0 ${iconClass}`} />
                                )}
                                <span className="text-neutral-600">{label}</span>
                              </div>
                            );
                          }
                          case "source":
                            return (
                              <div key={partIndex} className="mt-2 text-xs text-neutral-500">
                                Source: {JSON.stringify(part.source)}
                              </div>
                            );
                          case "step-start":
                            return partIndex > 0 ? <hr key={partIndex} className="my-3 border-neutral-200" /> : null;
                          default:
                            return null;
                        }
                      })}
                      {isLoading &&
                        message.role === "assistant" &&
                        messages.indexOf(message) === messages.length - 1 && (
                          <div className="flex items-center gap-2 mt-3 text-neutral-500">
                            <Loader2 className="h-3 w-3 animate-spin" />
                            <span className="text-sm">Generating...</span>
                          </div>
                        )}
                    </>
                  ) : message.content ? (
                    message.role === "user" ? (
                      <span className="whitespace-pre-wrap">{message.content}</span>
                    ) : (
                      <MarkdownRenderer content={message.content} className="prose-sm" />
                    )
                  ) : isLoading &&
                    message.role === "assistant" &&
                    messages.indexOf(message) === messages.length - 1 ? (
                    <div className="flex items-center gap-2 text-neutral-500">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span className="text-sm">Generating...</span>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
            
            {message.role === "user" && (
              <div className="flex-shrink-0">
                <div className="w-9 h-9 rounded-lg bg-blue-600 shadow-sm flex items-center justify-center">
                  <User className="h-4.5 w-4.5 text-white" />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}