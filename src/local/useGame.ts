import { useEffect, useRef, useState } from "react";
import { createStore, get, update } from "idb-keyval";
import { empty, isPlayer, migrate, reducePlayer, type Action, type Player } from "../domain/player";

const guestKey = "session-v2";
const storage = createStore("118-atlas", "games");
type Save = { revision: number; player: Player };
type Status = "loading" | "ready" | "memory" | "invalid" | "conflict";

export async function guestHistory() {
  const saved=await get<Save>(guestKey,storage);
  return saved && isPlayer(saved.player) ? saved.player.history : [];
}

export function useGame(account?:string|null) {
  const key=account ? "profile-v3-"+account : guestKey;
  const [player, setPlayer] = useState(empty);
  const [status, setStatus] = useState<Status>("loading");
  const current = useRef<Save>({ revision: 0, player: empty });
  const generation = useRef(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const saved = await get<Save>(key, storage);
        const snapshot = saved ? saved.player : account ? empty :
          migrate((await get("session-v1",storage))?.game, Date.now());
        if (!active) return;
        const valid = isPlayer(snapshot) && (!saved || Number.isSafeInteger(saved.revision));
        const player = valid ? snapshot : empty;
        current.current = { revision:valid && saved ? saved.revision : 0, player };
        setPlayer(player);
        setStatus(valid ? "ready" : "invalid");
      } catch {
        if (active) setStatus("memory");
      }
    }
    void load();
    return () => { active = false; };
  }, [key,account]);

  function dispatch(action: Action) {
    if (status === "loading") return;
    const before = current.current;
    const next = reducePlayer(before.player, action, Date.now());
    if (before.player === next) return;
    const save = { revision: before.revision + 1, player:next };
    current.current = save;
    setPlayer(next);
    if (status === "memory") return;
    if (status !== "ready") setStatus("ready");
    const stamp = generation.current;
    // Serialize the answer, finished-game history and earned progress in one transaction.
    void update<Save>(key, old => {
      if (generation.current !== stamp) return old ?? save;
      if (old && old.revision !== before.revision && isPlayer(old.player) && Number.isSafeInteger(old.revision)) {
        generation.current++;
        current.current = old;
        setPlayer(old.player);
        setStatus("conflict");
        return old;
      }
      return save;
    }, storage).catch(() => {
      generation.current++;
      setStatus("memory");
    });
  }

  return { player, status, dispatch };
}
