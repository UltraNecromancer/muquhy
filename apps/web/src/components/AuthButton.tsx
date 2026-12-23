// free signals: https://194-242-56-10.sslip.io/m/gh
import {
  DynamicWidget,
  useDynamicContext
} from '@dynamic-labs/sdk-react-core';

export function AuthButton() {
  const { user, handleLogOut } = useDynamicContext();

  if (!user) {
    return <DynamicWidget />;
  }

  return (
    <button
      type="button"
      className="account-button"
      onClick={() => void handleLogOut()}
    >
      Log out
    </button>
  );
}
