import { IMessages } from './IMessages';

export interface IRequestResult<TypeOut> {
  success: boolean;
  payload: TypeOut;
  errors: IMessages[];
  messages: Array<IMessages>;
}
