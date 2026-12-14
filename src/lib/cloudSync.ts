import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  createInitialHubState,
  formatVnDateShort,
  toIsoDate,
  type HubState,
  type PreviewFixedCost,
  type PreviewFood,
  type PreviewHealth,
  type PreviewIdea,
  type PreviewNote,
  type PreviewTask,
  type PreviewTopic,
  type PreviewTx,
} from '../data/previewStore';
import { db, handleFirestoreError, OperationType } from './firebase';

export function safeDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

function clampStr(v: string, max: number): string {
  return v.trim().slice(0, max);
}

function clampColor(c?: string): string {
  return c && /^#[0-9A-Fa-f]{6}$/.test(c) ? c : '#829A91';
}

function clampTime(t?: string): string {
  return t && /^\d{2}:\d{2}$/.test(t) ? t : '09:00';
}

function clampDate(d?: string): string {
  return d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : toIsoDate(new Date());
}

export async function ensureCloudProfile(uid: string, defaultName: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (snap.exists()) return;

  const initial = createInitialHubState();
  const batch = writeBatch(db);
  const nowTs = serverTimestamp();

  batch.set(userRef, {
    ownerId: uid,
    displayName: clampStr(defaultName || 'bạn', 80) || 'bạn',
    motionOn: true,
    seeded: true,
    createdAt: nowTs,
    updatedAt: nowTs,
  });

  if (initial.foods[0]) {
    const f = initial.foods[0];
    batch.set(doc(db, 'users', uid, 'foods', safeDocId(f.id)), {
      ownerId: uid,
      name: clampStr(f.name, 120),
      address: clampStr(f.address, 200),
      meal: f.meal,
      cuisine: clampStr(f.cuisine, 80),
      price: clampStr(f.price, 60),
      rating: Math.min(5, Math.max(1, Math.round(f.rating))),
      favorite: f.favorite,
      notes: clampStr(f.notes, 600),
      imageUrl: '',
      mapsUrl: '',
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  if (initial.ideas[0]) {
    const i = initial.ideas[0];
    batch.set(doc(db, 'users', uid, 'ideas', safeDocId(i.id)), {
      ownerId: uid,
      title: clampStr(i.title, 160),
      content: clampStr(i.content, 2000),
      category: clampStr(i.category, 60) || 'Chung',
      priority: i.priority,
      status: i.status,
      date: clampStr(i.date, 20) || formatVnDateShort(toIsoDate(new Date())),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  if (initial.health[0]) {
    const h = initial.health[0];
    batch.set(doc(db, 'users', uid, 'healthLogs', safeDocId(h.date)), {
      ownerId: uid,
      date: clampDate(h.date),
      pushups: Math.round(h.pushups),
      steps: Math.round(h.steps),
      sleep: h.sleep,
      weight: h.weight,
      workout: Math.round(h.workout),
      notes: clampStr(h.notes, 500),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  const starterTopic = initial.topics[0];
  if (starterTopic) {
    const topicId = safeDocId(starterTopic.id);
    batch.set(doc(db, 'users', uid, 'topics', topicId), {
      ownerId: uid,
      title: clampStr(starterTopic.title, 120),
      description: clampStr(starterTopic.description, 300),
      color: clampColor(starterTopic.color),
      createdAt: nowTs,
      updatedAt: nowTs,
    });

    if (initial.notes[0]) {
      const n = initial.notes[0];
      batch.set(doc(db, 'users', uid, 'notes', safeDocId(n.id)), {
        ownerId: uid,
        topicId,
        title: clampStr(n.title, 160),
        content: clampStr(n.content, 8000),
        tags: n.tags.slice(0, 10).map((t) => clampStr(t, 40)).filter(Boolean),
        pinned: n.pinned,
        images: n.images.slice(0, 3).filter((u) => u.length <= 250000),
        updatedAtLabel: clampStr(n.updatedAt, 40),
        createdAt: nowTs,
        updatedAt: nowTs,
      });
    }
  }

  if (initial.txs[1]) {
    const tx = initial.txs[1];
    batch.set(doc(db, 'users', uid, 'txs', safeDocId(tx.id)), {
      ownerId: uid,
      date: clampDate(tx.date),
      kind: tx.kind,
      category: clampStr(tx.category, 60) || 'Khác',
      title: clampStr(tx.title, 160),
      amount: Math.max(0, tx.amount),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  if (initial.fixedCosts[0]) {
    const fc = initial.fixedCosts[0];
    batch.set(doc(db, 'users', uid, 'fixedCosts', safeDocId(fc.id)), {
      ownerId: uid,
      title: clampStr(fc.title, 120),
      category: clampStr(fc.category, 60) || 'Cố định',
      amount: Math.max(0, fc.amount),
      dayOfMonth: Math.min(31, Math.max(1, Math.round(fc.dayOfMonth))),
      active: fc.active,
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  if (initial.tasks[0]) {
    const tk = initial.tasks[0];
    batch.set(doc(db, 'users', uid, 'tasks', safeDocId(tk.id)), {
      ownerId: uid,
      title: clampStr(tk.title, 160),
      date: clampDate(tk.date),
      time: clampTime(tk.time),
      priority: tk.priority,
      done: tk.done,
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export function subscribeUserHub(
  uid: string,
  onUpdate: (partial: Partial<HubState>) => void
): () => void {
  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        onUpdate({
          displayName: typeof d.displayName === 'string' ? d.displayName : 'bạn',
          motionOn: typeof d.motionOn === 'boolean' ? d.motionOn : true,
        });
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    )
  );

  const subCol = <T,>(
    colName: string,
    mapDoc: (id: string, d: Record<string, unknown>) => T,
    apply: (items: T[]) => void
  ) => {
    const path = `users/${uid}/${colName}`;
    const q = query(collection(db, 'users', uid, colName), where('ownerId', '==', uid), limit(200));
    unsubs.push(
      onSnapshot(
        q,
        (snap) => {
          apply(snap.docs.map((docSnap) => mapDoc(docSnap.id, docSnap.data() as Record<string, unknown>)));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, path)
      )
    );
  };

  subCol<PreviewFood>(
    'foods',
    (id, d) => ({
      id,
      name: String(d.name || ''),
      address: String(d.address || ''),
      meal: (d.meal as PreviewFood['meal']) || 'lunch',
      cuisine: String(d.cuisine || ''),
      price: String(d.price || ''),
      rating: Number(d.rating || 5),
      favorite: Boolean(d.favorite),
      notes: String(d.notes || ''),
      imageUrl: typeof d.imageUrl === 'string' && d.imageUrl ? d.imageUrl : undefined,
      mapsUrl: typeof d.mapsUrl === 'string' && d.mapsUrl ? d.mapsUrl : undefined,
    }),
    (foods) => onUpdate({ foods })
  );

  subCol<PreviewIdea>(
    'ideas',
    (id, d) => ({
      id,
      title: String(d.title || ''),
      content: String(d.content || ''),
      category: String(d.category || 'Chung'),
      priority: (d.priority as PreviewIdea['priority']) || 'medium',
      status: (d.status as PreviewIdea['status']) || 'new',
      date: String(d.date || ''),
    }),
    (ideas) => onUpdate({ ideas })
  );

  subCol<PreviewHealth>(
    'healthLogs',
    (id, d) => ({
      id,
      date: String(d.date || ''),
      pushups: Number(d.pushups || 0),
      steps: Number(d.steps || 0),
      sleep: Number(d.sleep || 0),
      weight: Number(d.weight || 0),
      workout: Number(d.workout || 0),
      notes: String(d.notes || ''),
    }),
    (health) => onUpdate({ health: health.sort((a, b) => b.date.localeCompare(a.date)) })
  );

  subCol<PreviewTopic>(
    'topics',
    (id, d) => ({
      id,
      title: String(d.title || ''),
      description: String(d.description || ''),
      color: String(d.color || '#829A91'),
    }),
    (topics) => onUpdate({ topics })
  );

  subCol<PreviewNote>(
    'notes',
    (id, d) => ({
      id,
      topicId: String(d.topicId || ''),
      title: String(d.title || ''),
      content: String(d.content || ''),
      tags: Array.isArray(d.tags) ? d.tags.map(String) : [],
      pinned: Boolean(d.pinned),
      images: Array.isArray(d.images) ? d.images.map(String) : [],
      updatedAt: String(d.updatedAtLabel || ''),
    }),
    (notes) => onUpdate({ notes })
  );

  subCol<PreviewTx>(
    'txs',
    (id, d) => ({
      id,
      date: String(d.date || ''),
      kind: (d.kind as PreviewTx['kind']) || 'expense',
      category: String(d.category || 'Khác'),
      title: String(d.title || ''),
      amount: Number(d.amount || 0),
    }),
    (txs) => onUpdate({ txs: txs.sort((a, b) => b.date.localeCompare(a.date)) })
  );

  subCol<PreviewFixedCost>(
    'fixedCosts',
    (id, d) => ({
      id,
      title: String(d.title || ''),
      category: String(d.category || 'Cố định'),
      amount: Number(d.amount || 0),
      dayOfMonth: Number(d.dayOfMonth || 1),
      active: Boolean(d.active),
    }),
    (fixedCosts) => onUpdate({ fixedCosts })
  );

  subCol<PreviewTask>(
    'tasks',
    (id, d) => ({
      id,
      title: String(d.title || ''),
      date: String(d.date || ''),
      time: String(d.time || '09:00'),
      priority: (d.priority as PreviewTask['priority']) || 'medium',
      done: Boolean(d.done),
    }),
    (tasks) => onUpdate({ tasks })
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function cloudUpdateProfile(uid: string, displayName: string, motionOn: boolean): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clampStr(displayName || 'bạn', 80) || 'bạn',
      motionOn,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function cloudSaveFood(uid: string, food: PreviewFood, isNew: boolean): Promise<void> {
  const id = safeDocId(food.id);
  const path = `users/${uid}/foods/${id}`;
  const ref = doc(db, 'users', uid, 'foods', id);
  try {
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        name: clampStr(food.name, 120) || 'Quán ăn',
        address: clampStr(food.address, 200),
        meal: food.meal,
        cuisine: clampStr(food.cuisine, 80),
        price: clampStr(food.price, 60),
        rating: Math.min(5, Math.max(1, Math.round(food.rating))),
        favorite: food.favorite,
        notes: clampStr(food.notes, 600),
        imageUrl: (food.imageUrl || '').slice(0, 250000),
        mapsUrl: clampStr(food.mapsUrl || '', 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        name: clampStr(food.name, 120) || 'Quán ăn',
        address: clampStr(food.address, 200),
        meal: food.meal,
        cuisine: clampStr(food.cuisine, 80),
        price: clampStr(food.price, 60),
        rating: Math.min(5, Math.max(1, Math.round(food.rating))),
        notes: clampStr(food.notes, 600),
        imageUrl: (food.imageUrl || '').slice(0, 250000),
        mapsUrl: clampStr(food.mapsUrl || '', 400),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudToggleFoodFav(uid: string, foodId: string, favorite: boolean): Promise<void> {
  const id = safeDocId(foodId);
  try {
    await updateDoc(doc(db, 'users', uid, 'foods', id), { favorite, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/foods/${id}`);
  }
}

export async function cloudDeleteDoc(uid: string, colName: string, docId: string): Promise<void> {
  const id = safeDocId(docId);
  try {
    await deleteDoc(doc(db, 'users', uid, colName, id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}/${colName}/${id}`);
  }
}

export async function cloudCreateIdea(uid: string, idea: PreviewIdea): Promise<void> {
  const id = safeDocId(idea.id);
  try {
    await setDoc(doc(db, 'users', uid, 'ideas', id), {
      ownerId: uid,
      title: clampStr(idea.title, 160) || 'Ý tưởng mới',
      content: clampStr(idea.content, 2000),
      category: clampStr(idea.category, 60) || 'Chung',
      priority: idea.priority,
      status: idea.status,
      date: clampStr(idea.date, 20) || formatVnDateShort(toIsoDate(new Date())),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/ideas/${id}`);
  }
}

export async function cloudUpdateIdeaStatus(uid: string, ideaId: string, status: PreviewIdea['status']): Promise<void> {
  const id = safeDocId(ideaId);
  try {
    await updateDoc(doc(db, 'users', uid, 'ideas', id), { status, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/ideas/${id}`);
  }
}

export async function cloudUpsertHealth(uid: string, log: PreviewHealth): Promise<void> {
  const dateStr = clampDate(log.date);
  const id = safeDocId(dateStr);
  const ref = doc(db, 'users', uid, 'healthLogs', id);
  const path = `users/${uid}/healthLogs/${id}`;
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        pushups: Math.min(5000, Math.max(0, Math.round(log.pushups))),
        steps: Math.min(200000, Math.max(0, Math.round(log.steps))),
        sleep: Math.min(24, Math.max(0, log.sleep)),
        weight: Math.min(400, Math.max(0, log.weight)),
        workout: Math.min(1440, Math.max(0, Math.round(log.workout))),
        notes: clampStr(log.notes, 500),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        date: dateStr,
        pushups: Math.min(5000, Math.max(0, Math.round(log.pushups))),
        steps: Math.min(200000, Math.max(0, Math.round(log.steps))),
        sleep: Math.min(24, Math.max(0, log.sleep)),
        weight: Math.min(400, Math.max(0, log.weight)),
        workout: Math.min(1440, Math.max(0, Math.round(log.workout))),
        notes: clampStr(log.notes, 500),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function cloudCreateTopic(uid: string, topic: PreviewTopic): Promise<void> {
  const id = safeDocId(topic.id);
  try {
    await setDoc(doc(db, 'users', uid, 'topics', id), {
      ownerId: uid,
      title: clampStr(topic.title, 120) || 'Chủ đề mới',
      description: clampStr(topic.description, 300),
      color: clampColor(topic.color),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/topics/${id}`);
  }
}

export async function cloudDeleteTopicCascade(uid: string, topicId: string, noteIds: string[]): Promise<void> {
  const tid = safeDocId(topicId);
  const batch = writeBatch(db);
  noteIds.forEach((nid) => batch.delete(doc(db, 'users', uid, 'notes', safeDocId(nid))));
  batch.delete(doc(db, 'users', uid, 'topics', tid));
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}/topics/${tid}`);
  }
}

export async function cloudSaveNote(uid: string, note: PreviewNote, isNew: boolean): Promise<void> {
  const id = safeDocId(note.id);
  const ref = doc(db, 'users', uid, 'notes', id);
  const path = `users/${uid}/notes/${id}`;
  const cleanTags = note.tags.slice(0, 10).map((t) => clampStr(t, 40)).filter(Boolean);
  const cleanImages = note.images.slice(0, 3).filter((u) => u.length <= 250000);
  try {
    if (isNew) {
      await setDoc(ref, {
        ownerId: uid,
        topicId: safeDocId(note.topicId),
        title: clampStr(note.title, 160) || 'Ghi chú mới',
        content: clampStr(note.content, 8000),
        tags: cleanTags,
        pinned: note.pinned,
        images: cleanImages,
        updatedAtLabel: clampStr(note.updatedAt, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        title: clampStr(note.title, 160) || 'Ghi chú mới',
        content: clampStr(note.content, 8000),
        tags: cleanTags,
        images: cleanImages,
        updatedAtLabel: clampStr(note.updatedAt, 40),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function cloudToggleNotePin(uid: string, noteId: string, pinned: boolean): Promise<void> {
  const id = safeDocId(noteId);
  try {
    await updateDoc(doc(db, 'users', uid, 'notes', id), { pinned, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/notes/${id}`);
  }
}

export async function cloudCreateTx(uid: string, tx: PreviewTx): Promise<void> {
  const id = safeDocId(tx.id);
  try {
    await setDoc(doc(db, 'users', uid, 'txs', id), {
      ownerId: uid,
      date: clampDate(tx.date),
      kind: tx.kind,
      category: clampStr(tx.category, 60) || 'Khác',
      title: clampStr(tx.title, 160) || 'Giao dịch',
      amount: Math.max(0, tx.amount),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/txs/${id}`);
  }
}

export async function cloudCreateFixedCost(uid: string, fc: PreviewFixedCost): Promise<void> {
  const id = safeDocId(fc.id);
  try {
    await setDoc(doc(db, 'users', uid, 'fixedCosts', id), {
      ownerId: uid,
      title: clampStr(fc.title, 120) || 'Chi phí cố định',
      category: clampStr(fc.category, 60) || 'Cố định',
      amount: Math.max(0, fc.amount),
      dayOfMonth: Math.min(31, Math.max(1, Math.round(fc.dayOfMonth))),
      active: fc.active,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/fixedCosts/${id}`);
  }
}

export async function cloudToggleFixedCost(uid: string, fcId: string, active: boolean): Promise<void> {
  const id = safeDocId(fcId);
  try {
    await updateDoc(doc(db, 'users', uid, 'fixedCosts', id), { active, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/fixedCosts/${id}`);
  }
}

export async function cloudCreateTask(uid: string, task: PreviewTask): Promise<void> {
  const id = safeDocId(task.id);
  try {
    await setDoc(doc(db, 'users', uid, 'tasks', id), {
      ownerId: uid,
      title: clampStr(task.title, 160) || 'Công việc mới',
      date: clampDate(task.date),
      time: clampTime(task.time),
      priority: task.priority,
      done: task.done,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}/tasks/${id}`);
  }
}

export async function cloudToggleTask(uid: string, taskId: string, done: boolean): Promise<void> {
  const id = safeDocId(taskId);
  try {
    await updateDoc(doc(db, 'users', uid, 'tasks', id), { done, updatedAt: serverTimestamp() });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/tasks/${id}`);
  }
}

export async function uploadHubStateToCloud(uid: string, state: HubState): Promise<void> {
  const nowTs = serverTimestamp();
  const batch = writeBatch(db);
  const userRef = doc(db, 'users', uid);

  batch.set(
    userRef,
    {
      ownerId: uid,
      displayName: clampStr(state.displayName || 'bạn', 80) || 'bạn',
      motionOn: state.motionOn,
      seeded: true,
      createdAt: nowTs,
      updatedAt: nowTs,
    },
    { merge: false }
  );

  const topicIdMap = new Map<string, string>();
  state.topics.slice(0, 40).forEach((t) => {
    const tid = safeDocId(t.id);
    topicIdMap.set(t.id, tid);
    batch.set(doc(db, 'users', uid, 'topics', tid), {
      ownerId: uid,
      title: clampStr(t.title, 120) || 'Chủ đề',
      description: clampStr(t.description, 300),
      color: clampColor(t.color),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.notes.slice(0, 80).forEach((n) => {
    const validTid = topicIdMap.get(n.topicId);
    if (!validTid) return;
    batch.set(doc(db, 'users', uid, 'notes', safeDocId(n.id)), {
      ownerId: uid,
      topicId: validTid,
      title: clampStr(n.title, 160) || 'Ghi chú',
      content: clampStr(n.content, 8000),
      tags: n.tags.slice(0, 10).map((tg) => clampStr(tg, 40)).filter(Boolean),
      pinned: n.pinned,
      images: n.images.slice(0, 3).filter((u) => u.length <= 250000),
      updatedAtLabel: clampStr(n.updatedAt, 40),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.foods.slice(0, 60).forEach((f) => {
    batch.set(doc(db, 'users', uid, 'foods', safeDocId(f.id)), {
      ownerId: uid,
      name: clampStr(f.name, 120) || 'Quán ăn',
      address: clampStr(f.address, 200),
      meal: f.meal,
      cuisine: clampStr(f.cuisine, 80),
      price: clampStr(f.price, 60),
      rating: Math.min(5, Math.max(1, Math.round(f.rating))),
      favorite: f.favorite,
      notes: clampStr(f.notes, 600),
      imageUrl: f.imageUrl && f.imageUrl.length <= 250000 ? f.imageUrl : '',
      mapsUrl: clampStr(f.mapsUrl || '', 400),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.ideas.slice(0, 60).forEach((i) => {
    batch.set(doc(db, 'users', uid, 'ideas', safeDocId(i.id)), {
      ownerId: uid,
      title: clampStr(i.title, 160) || 'Ý tưởng',
      content: clampStr(i.content, 2000),
      category: clampStr(i.category, 60) || 'Chung',
      priority: i.priority,
      status: i.status,
      date: clampStr(i.date, 20) || formatVnDateShort(toIsoDate(new Date())),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.health.slice(0, 40).forEach((h) => {
    const dStr = clampDate(h.date);
    batch.set(doc(db, 'users', uid, 'healthLogs', safeDocId(dStr)), {
      ownerId: uid,
      date: dStr,
      pushups: Math.min(5000, Math.max(0, Math.round(h.pushups))),
      steps: Math.min(200000, Math.max(0, Math.round(h.steps))),
      sleep: Math.min(24, Math.max(0, h.sleep)),
      weight: Math.min(400, Math.max(0, h.weight)),
      workout: Math.min(1440, Math.max(0, Math.round(h.workout))),
      notes: clampStr(h.notes, 500),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.txs.slice(0, 80).forEach((tx) => {
    batch.set(doc(db, 'users', uid, 'txs', safeDocId(tx.id)), {
      ownerId: uid,
      date: clampDate(tx.date),
      kind: tx.kind,
      category: clampStr(tx.category, 60) || 'Khác',
      title: clampStr(tx.title, 160) || 'Giao dịch',
      amount: Math.max(0, tx.amount),
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.fixedCosts.slice(0, 30).forEach((fc) => {
    batch.set(doc(db, 'users', uid, 'fixedCosts', safeDocId(fc.id)), {
      ownerId: uid,
      title: clampStr(fc.title, 120) || 'Cố định',
      category: clampStr(fc.category, 60) || 'Cố định',
      amount: Math.max(0, fc.amount),
      dayOfMonth: Math.min(31, Math.max(1, Math.round(fc.dayOfMonth))),
      active: fc.active,
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  state.tasks.slice(0, 80).forEach((tk) => {
    batch.set(doc(db, 'users', uid, 'tasks', safeDocId(tk.id)), {
      ownerId: uid,
      title: clampStr(tk.title, 160) || 'Công việc',
      date: clampDate(tk.date),
      time: clampTime(tk.time),
      priority: tk.priority,
      done: tk.done,
      createdAt: nowTs,
      updatedAt: nowTs,
    });
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}
