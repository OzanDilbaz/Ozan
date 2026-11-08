import { useEffect, useReducer } from 'react';

const fetchReducer = (state, action) => {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, loading: false, data: action.payload };
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: action.payload };
    default:
      return state;
  }
};

export const useFetch = (fetchFunction, dependencies = []) => {
  const [state, dispatch] = useReducer(fetchReducer, {
    data: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    
    const loadData = async () => {
      dispatch({ type: 'FETCH_START' });
      try {
        const result = await fetchFunction(controller.signal);
        dispatch({ type: 'FETCH_SUCCESS', payload: result });
      } catch (err) {
        if (err.name !== 'AbortError') {
          dispatch({ type: 'FETCH_ERROR', payload: err.message });
        }
      }
    };

    loadData();

    return () => {
      controller.abort();
    };
   
  }, dependencies);

  return state;
};