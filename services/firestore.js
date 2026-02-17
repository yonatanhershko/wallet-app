import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    query,
    orderBy,
    serverTimestamp,
    Timestamp,
} from "firebase/firestore";
import { db } from "../firebaseConfig";

// ─── User Document ──────────────────────────────────────────

export const createUserDoc = async (uid, data) => {
    const userRef = doc(db, "users", uid);
    await setDoc(userRef, {
        uid,
        display_name: data.displayName || "",
        email: data.email || "",
        current_balance: 0,
        currency_symbol: "₪",
        created_at: serverTimestamp(),
    });
};

export const getUserDoc = async (uid) => {
    const userRef = doc(db, "users", uid);
    const snapshot = await getDoc(userRef);
    if (snapshot.exists()) {
        return { id: snapshot.id, ...snapshot.data() };
    }
    return null;
};

export const updateUserDoc = async (uid, data) => {
    const userRef = doc(db, "users", uid);
    await setDoc(userRef, data, { merge: true });
};

// ─── Transactions Sub-Collection ────────────────────────────

export const addTransaction = async (uid, txData) => {
    const txRef = collection(db, "users", uid, "transactions");
    const docRef = await addDoc(txRef, {
        ...txData,
        date: txData.date || Timestamp.now(),
        is_recurring_execution: txData.is_recurring_execution || false,
    });
    return docRef.id;
};

export const getTransactions = async (uid) => {
    const txRef = collection(db, "users", uid, "transactions");
    const q = query(txRef, orderBy("date", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const deleteTransaction = async (uid, txId) => {
    const txRef = doc(db, "users", uid, "transactions", txId);
    await deleteDoc(txRef);
};

// ─── Recurring Rules Sub-Collection ─────────────────────────

export const addRecurringRule = async (uid, ruleData) => {
    const rulesRef = collection(db, "users", uid, "recurring_rules");
    const docRef = await addDoc(rulesRef, {
        ...ruleData,
        is_active: true,
        next_trigger_date: ruleData.next_trigger_date || Timestamp.now(),
    });
    return docRef.id;
};

export const getRecurringRules = async (uid) => {
    const rulesRef = collection(db, "users", uid, "recurring_rules");
    const snapshot = await getDocs(rulesRef);
    return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const updateRecurringRule = async (uid, ruleId, data) => {
    const ruleRef = doc(db, "users", uid, "recurring_rules", ruleId);
    await updateDoc(ruleRef, data);
};

export const deleteRecurringRule = async (uid, ruleId) => {
    const ruleRef = doc(db, "users", uid, "recurring_rules", ruleId);
    await deleteDoc(ruleRef);
};
