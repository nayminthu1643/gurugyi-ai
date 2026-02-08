import { getConfig, updateConfig, getHistory, clearHistory, getBlockedUsers, blockUser, unblockUser } from "./store.js";

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { action, payload, password } = req.body;
  const config = getConfig();

  // Simple password check
  if (password !== config.adminPassword) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    switch (action) {
      case 'login':
        return res.status(200).json({ success: true });
      
      case 'get_config':
        return res.status(200).json(config);

      case 'update_config':
        const newConfig = updateConfig(payload);
        return res.status(200).json(newConfig);

      case 'get_history':
        const history = getHistory();
        return res.status(200).json(history);

      case 'clear_history':
        clearHistory();
        return res.status(200).json({ success: true });

      case 'get_blocked':
        return res.status(200).json(getBlockedUsers());

      case 'block_user':
        blockUser(payload.ip);
        return res.status(200).json({ success: true });

      case 'unblock_user':
        unblockUser(payload.ip);
        return res.status(200).json({ success: true });

      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
