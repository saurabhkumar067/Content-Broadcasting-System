import { MOCK_CONTENT } from './mockData';

let _items = [...MOCK_CONTENT];

export const store = {
  getAll: ()        => _items,
  findById: (id)    => _items.find((c) => c.id === id),
  add: (item)       => { _items = [item, ..._items]; return item; },
  update: (id, patch) => {
    _items = _items.map((c) => (c.id === id ? { ...c, ...patch } : c));
    return _items.find((c) => c.id === id);
  },
  reset: ()         => { _items = [...MOCK_CONTENT]; },
};
