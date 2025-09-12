import admin from "firebase-admin";
const firestore = admin.firestore;
export const getFirebaseId = async () => {
  const id =  admin.firestore().collection("_").doc().id;
  return id;
};

export const getDate = () => {
  const createdAt = firestore.Timestamp.fromDate(new Date());
  return createdAt;
};

export const getRandomString = (size = 50, chars:any) => {
  const result = [];
  const possibleCharacters = chars || 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const charSize = possibleCharacters.length;

  for (let i = 0; i < size; i++) {
    result.push(
      possibleCharacters.charAt(Math.floor(Math.random() * charSize))
    );
  }

  return result.join('');
}
