import { PageHeader } from "./PageHeader";
import { WalletEntry } from "./WalletEntry";

type Props = {
  title: string;
  message: string;
  /** The wallet page the retry leads back to; Holdings when left out. */
  section?: "loans";
};

/** Shown instead of a wallet section when the address is invalid or the request limit is reached. */
export function WalletProblem({ title, message, section }: Props) {
  return (
    <>
      <PageHeader title={title} />
      <WalletEntry icon="AlertTriangleBulk" title={message} section={section} />
    </>
  );
}
