import {useState} from 'react';
import {AppData, Cat, HealthItem, HealthLog, Lang, Routine, todayKey} from '../model';
import {ar, Copy} from '../i18n';
import {getCatAgeYears} from '../lib/care';

export type ModalKind = 'routine' | 'cat' | 'health' | 'log' | 'weight' | null;

type Options = {
  data: AppData;
  cat: Cat;
  lang: Lang;
  T: Copy;
  set: (patch: Partial<AppData>) => void;
};

// State and save logic for the bottom-sheet form used to add or edit cats, weights, routines,
// health items and log entries.
export function useEditorModal({data, cat, lang, T, set}: Options) {
  const [modal, setModal] = useState<ModalKind>(null);
  const [editing, setEditing] = useState(false);
  const [editingWeightIndex, setEditingWeightIndex] = useState<number | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');

  const openModal = (kind: ModalKind, edit = false, routine?: Routine) => {
    setEditing(edit);
    setEditingWeightIndex(null);
    setFormError('');
    setFields(
      kind === 'cat' && edit && cat
        ? {
            name: cat.id === 'miso' && cat.name === 'Luna' && lang === 'ar' ? ar.defaultCatName : cat.name,
            breed: cat.breed,
            ageYears: String(getCatAgeYears(cat)),
            weight: String(cat.weight),
            neutered: String(cat.neutered),
          }
        : kind === 'routine' && routine
          ? {
              routineId: routine.id,
              title: routine.title.en,
              titleAr: routine.title.ar,
              cadence: routine.cadence,
              category: routine.category,
            }
          : {},
    );
    setModal(kind);
  };

  const openWeightModal = (index?: number) => {
    setEditingWeightIndex(index ?? null);
    setEditing(index !== undefined);
    setFormError('');
    setFields({weight: index === undefined ? '' : String(cat?.weights[index]?.value ?? '')});
    setModal('weight');
  };

  const saveForm = () => {
    const id = Date.now().toString();
    if (modal === 'cat') {
      const age = Number(fields.ageYears),
        weight = Number(fields.weight);
      if (!fields.name?.trim()) {
        setFormError(T.catNameRequired);
        return;
      }
      if (fields.ageYears?.trim() === '' || !Number.isInteger(age) || age < 0 || age > 30) {
        setFormError(T.ageRangeError);
        return;
      }
      if (fields.weight?.trim() === '' || !Number.isFinite(weight) || weight < 0.1 || weight > 18) {
        setFormError(T.weightRangeError);
        return;
      }
      const birthYear = new Date().getFullYear() - age;
      if (editing && cat) {
        const savedName =
          cat.id === 'miso' && cat.name === 'Luna' && fields.name === ar.defaultCatName
            ? 'Luna'
            : fields.name.trim();
        const changedWeight = weight !== cat.weight;
        set({
          cats: data.cats.map((c) =>
            c.id === cat.id
              ? {
                  ...c,
                  name: savedName,
                  breed: fields.breed?.trim() || c.breed,
                  birthYear,
                  weight,
                  neutered: fields.neutered === 'true',
                  weights: changedWeight
                    ? [...c.weights, {id, date: todayKey().slice(0, 7), value: weight}]
                    : c.weights,
                }
              : c,
          ),
        });
      } else {
        const c: Cat = {
          id,
          name: fields.name.trim(),
          breed: fields.breed?.trim() || 'Mixed breed',
          birthYear,
          weight,
          neutered: fields.neutered === 'true',
          weights: [{id, date: todayKey().slice(0, 7), value: weight}],
        };
        set({cats: [...data.cats, c], activeCat: id});
      }
    } else if (modal === 'weight' && cat) {
      const value = Number(fields.weight);
      if (fields.weight?.trim() === '' || !Number.isFinite(value) || value < 0.1 || value > 18) {
        setFormError(T.weightRangeError);
        return;
      }
      const weights = [...cat.weights];
      if (editingWeightIndex !== null) {
        weights[editingWeightIndex] = {...weights[editingWeightIndex], value};
        const currentWeight = editingWeightIndex === weights.length - 1 ? value : cat.weight;
        set({cats: data.cats.map((c) => (c.id === cat.id ? {...c, weight: currentWeight, weights} : c))});
      } else {
        weights.push({id, date: todayKey().slice(0, 7), value});
        set({cats: data.cats.map((c) => (c.id === cat.id ? {...c, weight: value, weights} : c))});
      }
    } else if (modal === 'routine' && fields.title?.trim()) {
      if (editing) {
        set({
          routines: data.routines.map((r) =>
            r.id === fields.routineId
              ? {
                  ...r,
                  title: {en: fields.title, ar: fields.titleAr || fields.title},
                  cadence: fields.cadence === 'weekly' ? 'weekly' : 'daily',
                }
              : r,
          ),
        });
      } else {
        const r: Routine = {
          id,
          title: {en: fields.title, ar: fields.titleAr || fields.title},
          category: fields.category || 'care',
          cadence: fields.cadence === 'weekly' ? 'weekly' : 'daily',
          done: false,
        };
        set({routines: [...data.routines, r]});
      }
    } else if (modal === 'health' && fields.title?.trim()) {
      const h: HealthItem = {
        id,
        catId: cat?.id,
        title: {en: fields.title, ar: fields.titleAr || fields.title},
        kind: fields.kind === 'prevention' ? 'prevention' : 'vaccine',
        due: fields.due || todayKey(),
        done: false,
      };
      set({health: [...data.health, h]});
    } else if (modal === 'log' && fields.note?.trim()) {
      const l: HealthLog = {
        id,
        catId: cat?.id,
        date: todayKey(),
        kind: fields.kind || 'symptom',
        note: fields.note,
      };
      set({logs: [l, ...data.logs]});
    }
    setFormError('');
    setModal(null);
    setFields({});
    setEditingWeightIndex(null);
  };

  // The × button and Android back only hide the sheet; Cancel also clears the error.
  const close = () => setModal(null);
  const cancel = () => {
    setModal(null);
    setFormError('');
  };

  return {modal, editing, fields, setFields, formError, openModal, openWeightModal, saveForm, close, cancel};
}

export type EditorModalState = ReturnType<typeof useEditorModal>;
