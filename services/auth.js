import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    updateProfile,
    deleteUser,
} from "firebase/auth";
import { auth } from "../firebaseConfig";

export const signUp = async (email, password, displayName) => {
    const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password,
    );
    await updateProfile(userCredential.user, { displayName });
    return userCredential.user;
};

export const signIn = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password,
    );
    return userCredential.user;
};

export const signOut = async () => {
    await firebaseSignOut(auth);
};

export const deleteUserAccount = async () => {
    const currentUser = auth.currentUser;
    if (currentUser) {
        await deleteUser(currentUser);
    }
};
