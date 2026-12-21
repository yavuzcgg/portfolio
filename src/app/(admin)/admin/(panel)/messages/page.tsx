import { Inbox, Reply, ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { deleteMessage } from "@/actions/messages";
import { DeleteButton } from "@/components/admin/delete-button";
import {
  EmptySpamButton,
  NotSpamButton,
  ToggleReadButton,
} from "@/components/admin/message-actions";

export const dynamic = "force-dynamic";

type Message = {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  spam: boolean;
  createdAt: Date;
};

export default async function AdminMessagesPage() {
  const all = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
  const inbox = all.filter((m) => !m.spam);
  const spam = all.filter((m) => m.spam);

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-text-primary">
        Mesajlar
      </h1>

      {inbox.length === 0 ? (
        <div className="mt-10 flex max-w-3xl flex-col items-center gap-3 rounded-lg border border-border-token bg-surface-2 py-16 text-center">
          <Inbox className="size-10 text-text-tertiary" strokeWidth={1.5} aria-hidden="true" />
          <p className="font-medium text-text-primary">Henüz mesaj yok</p>
          <p className="text-sm text-text-secondary">
            İletişim formundan gelen mesajlar burada görünecek.
          </p>
        </div>
      ) : (
        <ul className="mt-6 max-w-3xl space-y-3">
          {inbox.map((msg) => (
            <MessageCard key={msg.id} msg={msg} />
          ))}
        </ul>
      )}

      {spam.length > 0 && (
        <details className="mt-10 max-w-3xl">
          <summary className="flex cursor-pointer list-none items-center gap-2 font-heading text-lg font-bold text-text-primary">
            <ShieldAlert className="size-5 text-text-tertiary" strokeWidth={1.75} aria-hidden="true" />
            Spam
            <span className="rounded-full bg-surface-3 px-2 py-0.5 font-mono text-xs font-medium text-text-secondary">
              {spam.length}
            </span>
            <span className="ml-auto text-sm font-normal text-text-tertiary">
              aç / kapat
            </span>
          </summary>
          <p className="mt-2 text-sm text-text-secondary">
            İçerik puanlamasıyla otomatik ayrıldı. Yanlış işaretlenen bir mesaj
            varsa kalkan simgesiyle gelen kutusuna geri alabilirsin.
          </p>
          <div className="mt-3 flex justify-end">
            <EmptySpamButton count={spam.length} />
          </div>
          <ul className="mt-3 space-y-3 opacity-80">
            {spam.map((msg) => (
              <MessageCard key={msg.id} msg={msg} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function MessageCard({ msg }: { msg: Message }) {
  return (
    <li
      className={`rounded-lg border bg-surface-2 p-5 ${
        msg.read || msg.spam ? "border-border-token" : "border-border-strong"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            {!msg.read && !msg.spam && (
              <span
                className="size-2 shrink-0 rounded-full bg-accent"
                aria-label="Okunmamış"
              />
            )}
            <span
              className={`truncate ${
                msg.read || msg.spam
                  ? "text-text-body"
                  : "font-semibold text-text-primary"
              }`}
            >
              {msg.name}
            </span>
            <a
              href={`mailto:${msg.email}`}
              className="truncate font-mono text-xs text-text-secondary hover:text-accent"
            >
              {msg.email}
            </a>
          </p>
          <time className="mt-0.5 block font-mono text-xs text-text-tertiary">
            {new Intl.DateTimeFormat("tr-TR", {
              dateStyle: "long",
              timeStyle: "short",
            }).format(msg.createdAt)}
          </time>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {msg.spam ? (
            <NotSpamButton id={msg.id} />
          ) : (
            <>
              <a
                href={`mailto:${msg.email}?subject=Re: Portfolyo iletişim`}
                aria-label={`${msg.name} adlı kişiye yanıt ver`}
                className="flex size-9 items-center justify-center rounded-lg text-text-secondary transition-colors duration-150 hover:bg-surface-3 hover:text-text-primary"
              >
                <Reply className="size-4" strokeWidth={1.75} />
              </a>
              <ToggleReadButton id={msg.id} read={msg.read} />
            </>
          )}
          <DeleteButton
            action={deleteMessage.bind(null, msg.id)}
            confirmText={`${msg.name} adlı kişinin mesajı silinsin mi?`}
            label="Mesajı sil"
          />
        </div>
      </div>
      <p className="mt-3 whitespace-pre-wrap wrap-break-word text-sm leading-relaxed text-text-body">
        {msg.message}
      </p>
    </li>
  );
}
