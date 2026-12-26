let name : string  | null = "Aayush";
name = null;
const getSavedUsername = () => null;

let uname2: string | null = getSavedUsername();
// if(uname2 !== null){
//     uname2?.toUpperCase();
// }
// user2?.type?.name?.length();

const user = ["Aayush", "John", "Doe"];
// const user2 = user.find((user) => user === "Aayush");
// console.log(user2);

const user2: string | undefined = user.find((user) => user === "Aayush");
console.log(user2?.toUpperCase());
