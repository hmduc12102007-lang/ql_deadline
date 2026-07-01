import axios from "axios";


const API = axios.create({
  baseURL: "http://localhost:3000",
});

export default API;


const getTasks = async () => {
  try {
    const res = await API.get("/tasks");
    console.log(res.data);
  } catch (err) {
    console.log(err);
  }
};