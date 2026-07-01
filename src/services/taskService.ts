import API from "../api/taskApi";

export const getTasks = async () => {
  try {
    const res = await API.get("/tasks");
    console.log(res.data);
    return res.data;
  } catch (err) {
    console.log(err);
  }
};