import { FreewriteCanvas } from "./FreewriteCanvas";

function FreewriteHomeCard(props: { readonly sdk: { readonly setWorkspaceMode: (id: string) => void } }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-border/75 bg-card/60 p-4">
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>Freewrite</span>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Distraction-free writing with session timer, local history, and AI reflection.
        </p>
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => props.sdk.setWorkspaceMode("freewrite")}
          className="inline-flex h-6.5 cursor-pointer items-center justify-center rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent"
        >
          Open Freewrite
        </button>
      </div>
    </div>
  );
}

const freewriteExtension = {
  id: "sandbox.freewrite",
  activate(sdk: any) {
    const disposers: Array<() => void> = [];

    disposers.push(
      sdk.registerSlot({
        kind: "home-card",
        id: "freewrite-launcher",
        order: 20,
        render: () => <FreewriteHomeCard sdk={sdk} />,
      }),
    );

    disposers.push(
      sdk.registerSlot({
        kind: "workspace-mode",
        id: "freewrite",
        label: "Freewrite",
        order: 20,
      }),
    );

    disposers.push(
      sdk.registerSlot({
        kind: "main-canvas",
        id: "freewrite",
        mode: "freewrite",
        order: 10,
        render: () => <FreewriteCanvas sdk={sdk} />,
      }),
    );

    if (sdk.actions?.register) {
      disposers.push(
        sdk.actions.register({
          id: "open",
          title: "Open Freewrite",
          description: "Switch Sandbox to the Freewrite writing workspace.",
          run: () => {
            sdk.setWorkspaceMode("freewrite");
            return { ok: true, mode: "freewrite" };
          },
        }),
      );
      disposers.push(
        sdk.actions.register({
          id: "list-entries",
          title: "List Freewrite Entries",
          description: "Return saved Freewrite entries and current writing settings.",
          run: async () => {
            const res = await sdk.http?.fetch("/entries");
            if (!res?.ok) return { ok: false, entries: [] };
            return await res.json();
          },
        }),
      );
      disposers.push(
        sdk.actions.register({
          id: "create-entry",
          title: "Create Freewrite Entry",
          description: "Create and save a new Freewrite entry with title and content.",
          inputSchema: {
            type: "object",
            properties: {
              title: { type: "string" },
              content: { type: "string" },
            },
            required: ["content"],
          },
          run: async (input: unknown) => {
            const payload = (input ?? {}) as { title?: string; content?: string };
            const now = new Date().toISOString();
            const entry = {
              id: `fw_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              title: payload.title?.trim() || "Untitled",
              content: String(payload.content ?? ""),
              createdAt: now,
              updatedAt: now,
            };
            const res = await sdk.http?.fetch("/entries", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ entry }),
            });
            return { ok: Boolean(res?.ok), entry };
          },
        }),
      );
    }

    return () => {
      for (const dispose of disposers) dispose();
    };
  },
};

export default freewriteExtension;
